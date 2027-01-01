/**
 * DHC ajánlatkérés és időpont-egyeztetés.
 * Script Properties:
 * DHC_AUTOMATION_SECRET = hosszú, véletlen titok (Cloudflare GOOGLE_AUTOMATION_SECRET ugyanaz)
 * DHC_CALENDAR_ID = dhcdhc62@gmail.com
 * Telepítés: Web app, Execute as: Me, Who has access: Anyone.
 */
const PROP = PropertiesService.getScriptProperties();
const ADMIN_EMAIL = "dhcdhc62@gmail.com";
const CALENDAR_ID = PROP.getProperty("DHC_CALENDAR_ID") || "dhcdhc62@gmail.com";
const TZ = "Europe/Budapest";

// A Cloudflare Worker D1 foglalási rekordjának biztonságos szinkronizálása.
// Script Properties: DHC_WORKER_SYNC_URL = https://dhc-ai-api.david-varadi7146.workers.dev/api/booking-sync
function syncBookingToWorker(order, status, start, end, eventId) {
  const endpoint = PROP.getProperty("DHC_WORKER_SYNC_URL");
  const secret = PROP.getProperty("DHC_AUTOMATION_SECRET");
  if (!endpoint || !secret) throw new Error("A DHC_WORKER_SYNC_URL vagy DHC_AUTOMATION_SECRET nincs beállítva.");
  const response = UrlFetchApp.fetch(endpoint, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      secret: secret,
      leadId: String(order.id),
      status: status,
      start: start ? new Date(start).toISOString() : "",
      end: end ? new Date(end).toISOString() : "",
      eventId: eventId || ""
    }),
    muteHttpExceptions: true
  });
  const result = JSON.parse(response.getContentText() || "{}");
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300 || result.ok !== true) {
    throw new Error("D1 foglalási szinkron sikertelen: " + (result.error || response.getResponseCode()));
  }
  return result;
}


function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    const data = p.payload ? Object.assign({}, JSON.parse(p.payload), p) : JSON.parse((e.postData && e.postData.contents) || "{}");
    const configuredSecret = PROP.getProperty("DHC_AUTOMATION_SECRET");
    if ((!configuredSecret || data.secret !== configuredSecret) && !validToken(data.id, data.token)) {
      return output({ ok: false, error: "unauthorized" });
    }
    let result;
    if (data.action === "createPending") result = withScriptLock(() => createPending(data));
    else if (data.action === "availability") result = getBusyIntervals(data.start, data.end);
    else if (data.action === "propose") result = withScriptLock(() => propose(data));
    else if (data.action === "adminAccept") return withScriptLock(() => adminAccept(data));
    else if (data.action === "accept") return withScriptLock(() => acceptOfferById(data.id, data.token));
    else if (data.action === "customerChange") result = customerChange(data);
    else result = { ok: false, error: "unknown_action" };
    if (p.payload && result.ok) return page("Sikeresen elküldve", "<p>A műveletet rögzítettük. Ezt az ablakot bezárhatod.</p>");
    return output(result);
  } catch (err) {
    console.error(err);
    return output({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const id = String(p.id || "");
  const token = String(p.token || "");
  const mode = String(p.mode || "admin");
  if (mode === "availability") {
    if (String(p.secret || "") !== PROP.getProperty("DHC_AUTOMATION_SECRET")) return output({ ok:false, error:"unauthorized" });
    try {
      expireOldPendingOrders();
      const start = String(p.start || ""), end = String(p.end || start);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start) return output({ok:false,error:"invalid_range"});
      const from = Utilities.parseDate(start + " 00:00", TZ, "yyyy-MM-dd HH:mm");
      const to = new Date(Utilities.parseDate(end + " 00:00", TZ, "yyyy-MM-dd HH:mm").getTime() + 86400000);
      const cal = CalendarApp.getCalendarById(CALENDAR_ID);
      if (!cal) throw new Error("DHC naptár nem érhető el.");
      const busy = cal.getEvents(from, to).filter(ev => ev.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT)
        .map(ev => ({start:ev.getStartTime().toISOString(),end:ev.getEndTime().toISOString()}));
      return output({ok:true,busy});
    } catch (err) {
      console.error(err);
      return output({ok:false,error:"calendar_unavailable"});
    }
  }
  const order = getOrder(id, token);
  if (!order) return page("Érvénytelen vagy lejárt hivatkozás.", "");
  if (mode === "admin") return adminPage(order, token);
  if (mode === "accept") return acceptConfirmationPage(order, token);
  if (mode === "change") return changePage(order, token);
  return page("Érvénytelen hivatkozás.", "");
}

function createPending(data) {
  const id = String(data.leadId || "");
  if (!id) throw new Error("Hiányzó ajánlatkérés-azonosító.");
  const key = "DHC_ORDER_" + id;
  const existing = PROP.getProperty(key);
  if (existing) { const saved = JSON.parse(existing); return { ok:true, duplicate:true, tentativeEventId:saved.tentativeEventId || "" }; }
  const order = { id, token:Utilities.getUuid()+Utilities.getUuid(), name:String(data.name||""), phone:String(data.phone||""), email:String(data.email||""), summary:String(data.summary||""), status:"new", createdAt:new Date().toISOString() };
  PROP.setProperty(key, JSON.stringify(order));
  try {
    const tentative = createTentativeCalendarEvent(order);
    if (!tentative) throw new Error("A függő naptáresemény nem jött létre.");
    order.tentativeEventId = tentative.getId();
    PROP.setProperty(key, JSON.stringify(order));
  } catch (calendarError) {
    PROP.deleteProperty(key); console.error("Függő naptáresemény nem jött létre: " + calendarError); throw calendarError;
  }
  const adminUrl = ScriptApp.getService().getUrl() + "?mode=admin&id=" + encodeURIComponent(id) + "&token=" + encodeURIComponent(order.token);
  let adminNotified = false;
  try {
    GmailApp.sendEmail(ADMIN_EMAIL, "DHC | Új munka, visszaigazolásra vár",
      "Új ajánlatkérés érkezett. A piros naptáreseményben is megtalálod az adatlap linkjét.\n\n" + order.summary + "\n\nJóváhagyás és időpontadás: " + adminUrl,
      { name:"DHC weboldal", replyTo:ADMIN_EMAIL });
    adminNotified = true;
  } catch (mailError) { console.error("DHC admin értesítő e-mail nem ment ki: " + mailError); }
  return { ok:true, pending:true, adminNotified, tentativeEventId:order.tentativeEventId || "" };
}

function createTentativeCalendarEvent(order) {
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (!cal) throw new Error("DHC naptár nem érhető el: " + CALENDAR_ID);
  const dateMatch = String(order.summary||"").match(/Preferált dátum:\s*(\d{4}-\d{2}-\d{2})/i);
  const timeMatch = String(order.summary||"").match(/Kezdés:\s*(\d{2}:\d{2})/i);
  const duration = Math.max(6, Math.min(10, getRequestedDuration(order.summary)));
  const adminUrl = ScriptApp.getService().getUrl() + "?mode=admin&id=" + encodeURIComponent(order.id) + "&token=" + encodeURIComponent(order.token);
  const title = "VISSZAIGAZOLÁSRA VÁR | " + order.name + " | DHC";
  const description = "DHC AJÁNLATKÉRÉS – VISSZAIGAZOLÁSRA VÁR\n\n" + order.summary + "\n\nAdminisztráció: " + adminUrl;
  if (dateMatch && timeMatch) {
    const start = Utilities.parseDate(dateMatch[1]+" "+timeMatch[1], TZ, "yyyy-MM-dd HH:mm");
    const end = new Date(start.getTime()+duration*3600000);
    const event = cal.createEvent(title, start, end, { location:extractLocation(order.summary), description:description });
    event.setColor(CalendarApp.EventColor.RED);
    event.setTransparency(CalendarApp.EventTransparency.OPAQUE);
    return event;
  }
  const today = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd");
  const day = dateMatch ? Utilities.parseDate(dateMatch[1]+" 12:00", TZ, "yyyy-MM-dd HH:mm") : Utilities.parseDate(today+" 12:00", TZ, "yyyy-MM-dd HH:mm");
  const event = cal.createAllDayEvent(title, day, { location:extractLocation(order.summary), description:description+(dateMatch?"\n\nAz ügyfél napot jelölt, pontos kezdési időt nem adott meg.":"\n\nAz ügyfél nem adott meg konkrét dátumot. Ez adminisztrációs emlékeztető, nem vállalt időpont.") });
  event.setColor(CalendarApp.EventColor.RED);
  event.setTransparency(CalendarApp.EventTransparency.OPAQUE);
  return event;
}

function createBlockingEvent(order, start, end, title, excludeEventId) {
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (!cal) throw new Error("DHC naptár nem érhető el: " + CALENDAR_ID);
  const conflict = cal.getEvents(start, end).some(ev =>
    ev.getId() !== excludeEventId && ev.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT
  );
  if (conflict) throw new Error("A kiválasztott időpontot időközben más foglalás érinti.");
  const adminUrl = ScriptApp.getService().getUrl() + "?mode=admin&id=" + encodeURIComponent(order.id) + "&token=" + encodeURIComponent(order.token);
  const event = cal.createEvent(title, start, end, {
    location: extractLocation(order.summary),
    description: "DHC AJÁNLATKÉRÉS – VISSZAIGAZOLÁSRA VÁR\n\n" + order.summary + "\n\nAdminisztráció: " + adminUrl
  });
  event.setColor(CalendarApp.EventColor.RED);
  event.setTransparency(CalendarApp.EventTransparency.OPAQUE);
  return event;
}

function adminPage(order, token) {
  const url = ScriptApp.getService().getUrl();
  const acceptPayload = escAttr(JSON.stringify({action:"adminAccept",id:order.id,token:token}));
  const proposePayload = escAttr(JSON.stringify({action:"propose",id:order.id,token:token}));
  const current = order.proposal ? "<p><b>Jelenlegi ajánlott időpont:</b><br>" + esc(formatProposal(order.proposal)) + "</p>" : "";
  const body = '<h2>Új DHC ajánlatkérés</h2><p><b>' + esc(order.name) + '</b> · ' + esc(order.phone) + ' · ' + esc(order.email) + '</p><pre>' + esc(order.summary) + '</pre>' + current +
    '<form method="post" action="' + url + '"><input type="hidden" name="payload" value="' + acceptPayload + '"><button type="submit">Munka elfogadása és visszaigazolása</button></form>' +
    '<hr><h3>Új időpontot ajánlok</h3><form method="post" action="' + url + '"><input type="hidden" name="payload" value="' + proposePayload + '">' +
    '<label>Új dátum<input name="date" type="date" required></label><label>Kezdés<input name="time" type="time" required></label>' +
    '<label>Várható időtartam (óra)<input name="duration" type="number" min="6" max="10" value="' + escAttr(String(Math.max(6,Math.min(10,getRequestedDuration(order.summary))))) + '" required></label>' +
    '<label>Megjegyzés az ügyfélnek<textarea name="note" rows="4"></textarea></label><button type="submit">Új időpont elküldése e-mailben</button></form>';
  return page("DHC időpont-egyeztetés", body);
}

function propose(data) {
  const order = getOrder(data.id,data.token);
  if (!order) throw new Error("Érvénytelen hivatkozás.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date||"") || !/^\d{2}:\d{2}$/.test(data.time||"")) throw new Error("Adj meg érvényes dátumot és időpontot.");
  const duration = Number(data.duration);
  if (!Number.isFinite(duration)||duration<6||duration>10) throw new Error("A vállalható időtartam 6–10 óra lehet.");
  const start = Utilities.parseDate(data.date+" "+data.time,TZ,"yyyy-MM-dd HH:mm");
  if (start<=new Date()) throw new Error("Csak jövőbeli időpont ajánlható fel.");
  const end = new Date(start.getTime()+duration*3600000);
  const previousEventId = order.tentativeEventId||"";
  const proposedEvent = createBlockingEvent(order,start,end,"VISSZAIGAZOLÁSRA VÁR | "+order.name+" | DHC",previousEventId);
  order.tentativeEventId = proposedEvent.getId();
  order.proposal = {date:data.date,time:data.time,duration,note:String(data.note||"")};
  order.status = "offered";
  PROP.setProperty("DHC_ORDER_"+order.id,JSON.stringify(order));
  if (previousEventId && previousEventId!==order.tentativeEventId) {
    try { const cal=CalendarApp.getCalendarById(CALENDAR_ID); const previous=cal&&cal.getEventById(previousEventId); if(previous)previous.deleteEvent(); }
    catch(cleanupError){console.error("Korábbi függő esemény törlése nem sikerült: "+cleanupError);}
  }
  GmailApp.sendEmail(order.email,"DHC | Új időpontjavaslat",
    "Kedves "+order.name+"!\n\nA DHC az alábbi új időpontot ajánlja fel az Ön takarításához:\n"+formatProposal(order.proposal)+
    "\n\nKérjük, válaszoljon erre az e-mailre vagy hívjon minket az időpont egyeztetéséhez.\n\nDHC Dirty House Cleaning\n+36 70 857 6483",
    {name:"DHC Dirty House Cleaning",replyTo:ADMIN_EMAIL});
  return {ok:true};
}

function adminAccept(data) {
  const order = getOrder(data.id,data.token);
  if (!order) return page("Érvénytelen vagy lejárt hivatkozás.","");
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (!cal) throw new Error("A DHC naptár nem érhető el.");
  const eventId = order.calendarEventId || order.tentativeEventId;
  const event = eventId ? cal.getEventById(eventId) : null;
  if (!event) throw new Error("A függő naptáresemény nem található.");
  if (order.status !== "confirmed") {
    if (event.isAllDayEvent()) return page("Még nincs pontos időpont.","<p>Először adj meg egy dátumot és kezdést az „Új időpontot ajánlok” résznél.</p>");
    if (event.getStartTime() <= new Date()) return page("Ez az időpont már elmúlt.","<p>Adj meg egy jövőbeli időpontot az ajánlatkérő adatlapján.</p>");
    const conflict = cal.getEvents(event.getStartTime(),event.getEndTime()).some(other =>
      other.getId() !== event.getId() && other.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT
    );
    if (conflict) return page("Az időpont ütközik egy másik naptáreseménnyel.","<p>Adj meg egy másik időpontot az ajánlatkérő adatlapján.</p>");
    event.setTitle("DHC | VISSZAIGAZOLT | " + order.name);
    event.setColor(CalendarApp.EventColor.GREEN);
    const adminUrl = ScriptApp.getService().getUrl() + "?mode=admin&id=" + encodeURIComponent(order.id) + "&token=" + encodeURIComponent(order.token);
    event.setDescription("DHC – VISSZAIGAZOLT MUNKA\n\n" + order.summary +
      (order.proposal ? "\n\nVégleges időpont:\n" + formatProposal(order.proposal) : "") + "\n\nAdminisztráció: " + adminUrl);
    order.status = "confirmed";
    order.confirmedAt = new Date().toISOString();
    order.calendarEventId = event.getId();
    PROP.setProperty("DHC_ORDER_" + order.id, JSON.stringify(order));
  }
  if (!order.confirmationEmailSent) {
    try {
      GmailApp.sendEmail(order.email,"DHC | Munkája visszaigazolva",
        "Kedves " + order.name + "!\n\nÖrömmel visszaigazoljuk a takarítás időpontját:\n" +
        "Dátum: " + Utilities.formatDate(event.getStartTime(),TZ,"yyyy.MM.dd.") +
        "\nKezdés: " + Utilities.formatDate(event.getStartTime(),TZ,"HH:mm") +
        "\nVárható időtartam: " + Math.round((event.getEndTime().getTime()-event.getStartTime().getTime())/3600000) + " óra" +
        "\n\nDHC Dirty House Cleaning\n+36 70 857 6483",
        {name:"DHC Dirty House Cleaning",replyTo:ADMIN_EMAIL});
      order.confirmationEmailSent = true;
      PROP.setProperty("DHC_ORDER_" + order.id, JSON.stringify(order));
    } catch (mailError) {
      console.error("DHC ügyfél-visszaigazolás nem ment ki: " + mailError);
      return page("A munka rögzítve, de az e-mail küldése sikertelen.","<p>A naptáresemény zöld. Nyisd meg újra ezt az adatlapot, és próbáld meg ismét az e-mail küldését.</p>");
    }
  }
  return page("A munkát visszaigazoltad.","<p>A naptáresemény zöld, az ügyfélnek elküldtük a visszaigazolást.</p>");
}

function acceptConfirmationPage(order, token) {
  if (order.status === "confirmed") return page("Az időpontot már visszaigazoltuk.", "<p>A DHC naptárába már bekerült.</p>");
  if (order.status !== "offered" || !order.proposal) return page("Ehhez az ajánlatkéréshez jelenleg nincs elfogadható időpont.");
  const action = JSON.stringify({action:"accept",id:order.id,token:token});
  const body = "<p>A felajánlott időpont:</p><pre>" + esc(formatProposal(order.proposal)) + "</pre>" +
    '<form method="post" action="' + ScriptApp.getService().getUrl() + '">' +
    '<input type="hidden" name="payload" value="' + escAttr(action) + '">' +
    '<button type="submit">Időpont elfogadása</button></form>';
  return page("Időpont elfogadása", body);
}

function acceptOfferById(id, token) {
  const order = getOrder(id, token);
  if (!order) return page("Érvénytelen vagy lejárt hivatkozás.", "");
  return acceptOffer(order, token);
}

function acceptOffer(order, token) {
  if (order.status === "confirmed") return page("Az időpontot már visszaigazoltuk.", "<p>A DHC naptárába már bekerült.</p>");
  if (order.status !== "offered" || !order.proposal) return page("Ehhez az ajánlatkéréshez jelenleg nincs elfogadható időpont.");
  if (!order.createdAt || Date.now() - Date.parse(order.createdAt) >= 24 * 60 * 60 * 1000) {
    expireOrder(order);
    return page("Az időpontajánlat érvényessége lejárt.", "<p>Kérjük, vegye fel a kapcsolatot a DHC csapatával egy új időpont egyeztetéséhez.</p>");
  }
  const start = Utilities.parseDate(order.proposal.date + " " + order.proposal.time, TZ, "yyyy-MM-dd HH:mm");
  const end = new Date(start.getTime() + order.proposal.duration * 3600000);
  if (start <= new Date()) return page("Ez az időpont már elmúlt.", "<p>Kérjük, vegye fel a kapcsolatot a DHC csapatával új időpont egyeztetéséhez.</p>");
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (!cal) return page("A DHC naptár nem érhető el. Kérjük, vegye fel velünk a kapcsolatot.");
  let event;
  try {
    event = createBlockingEvent(order, start, end, "DHC takarítás | " + order.name, order.tentativeEventId || "");
    event.setTransparency(CalendarApp.EventTransparency.OPAQUE);
    syncBookingToWorker(order, "confirmed", start, end, event.getId());
  } catch (err) {
    if (event) { try { event.deleteEvent(); } catch (cleanupError) { console.error("Sikertelen végleges esemény törlése nem sikerült: " + cleanupError); } }
    console.error("Foglalás elfogadása sikertelen: " + err);
    return page("Az időpontot időközben más foglalás érinti.", "<p>Kérjük, válaszoljon az ajánlati e-mailre, és egyeztetünk másik időpontot.</p>");
  }
  if (order.tentativeEventId) {
    try {
      const tentative = cal.getEventById(order.tentativeEventId);
      if (tentative) tentative.deleteEvent();
    } catch (cleanupError) {
      console.error("Feltételes esemény törlése nem sikerült, a végleges foglalás ettől még létrejött: " + cleanupError);
    }
  }
  order.status = "confirmed";
  order.confirmedAt = new Date().toISOString();
  order.calendarEventId = event.getId();
  order.tentativeEventId = "";
  PROP.setProperty("DHC_ORDER_" + order.id, JSON.stringify(order));
  const googleUrl = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("DHC takarítás") +
    "&dates=" + Utilities.formatDate(start, "UTC", "yyyyMMdd'T'HHmmss'Z'") + "/" + Utilities.formatDate(end, "UTC", "yyyyMMdd'T'HHmmss'Z'") +
    "&details=" + encodeURIComponent("DHC Dirty House Cleaning\n" + order.proposal.note) +
    "&location=" + encodeURIComponent(extractLocation(order.summary));
  const ics = makeIcs(order, start, end);
  try {
    GmailApp.sendEmail(ADMIN_EMAIL, "DHC | Ügyfél elfogadta az időpontot",
      order.name + " elfogadta az időpontot. A bejegyzés bekerült a DHC naptárába.\n\n" + formatProposal(order.proposal));
    GmailApp.sendEmail(order.email, "DHC | Időpont visszaigazolva",
      "Kedves " + order.name + "!\n\nKöszönjük, az időpontot rögzítettük:\n" + formatProposal(order.proposal) +
      "\n\nGoogle Naptár: " + googleUrl + "\n\nAz Apple Naptárhoz csatoltuk az .ics fájlt.\n\nDHC csapata",
      { name:"DHC Dirty House Cleaning", replyTo:ADMIN_EMAIL,
        attachments:[Utilities.newBlob(ics, "text/calendar", "DHC-idopont.ics")] });
  } catch (mailError) {
    console.error("Visszaigazoló e-mail küldése nem sikerült: " + mailError);
  }
  return page("Az időpontot sikeresen elfogadta.", "<p>A DHC naptárába bekerült. A visszaigazoló e-mail küldését is megpróbáltuk.</p>");
}

function changePage(order, token) {
  const action = JSON.stringify({action:"customerChange",id:order.id,token:token});
  const body = '<h2>Másik időpontot szeretnék</h2><p>Írja meg, melyik időpont lenne megfelelő.</p><form method="post" action="' + ScriptApp.getService().getUrl() + '">' +
    '<input type="hidden" name="payload" value="' + escAttr(action) + '">' +
    '<label>Javasolt időpont<input name="requested" type="text" placeholder="Pl. csütörtök 14 óra után" required></label>' +
    '<label>Megjegyzés<textarea name="note" rows="3"></textarea></label><button type="submit">Kérés elküldése</button></form>';
  return page("DHC időpont-egyeztetés", body);
}

function customerChange(data) {
  const order = getOrder(data.id, data.token);
  if (!order) throw new Error("Érvénytelen hivatkozás.");
  order.status = "change_requested";
  order.customerRequest = String(data.requested || "").slice(0,300);
  order.customerNote = String(data.note || "").slice(0,1000);
  PROP.setProperty("DHC_ORDER_" + order.id, JSON.stringify(order));
  GmailApp.sendEmail(ADMIN_EMAIL, "DHC | Az ügyfél másik időpontot kér",
    order.name + " másik időpontot szeretne.\nKérés: " + order.customerRequest + "\nMegjegyzés: " + order.customerNote +
    "\n\nAjánlatkérés:\n" + order.summary, { name:"DHC weboldal", replyTo:ADMIN_EMAIL });
  return {ok:true};
}

function getBusyIntervals(startValue, endValue) {
  const start = String(startValue || ""), end = String(endValue || start);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start) return {ok:false,error:"invalid_range"};
  expireOldPendingOrders();
  const from = Utilities.parseDate(start + " 00:00", TZ, "yyyy-MM-dd HH:mm");
  const to = new Date(Utilities.parseDate(end + " 00:00", TZ, "yyyy-MM-dd HH:mm").getTime() + 86400000);
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (!cal) throw new Error("DHC naptár nem érhető el.");
  const busy = cal.getEvents(from, to).filter(ev => ev.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT)
    .map(ev => ({start:ev.getStartTime().toISOString(),end:ev.getEndTime().toISOString()}));
  return {ok:true,busy};
}

function setupExpiryTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "expireOldPendingOrders");
  if (!exists) ScriptApp.newTrigger("expireOldPendingOrders").timeBased().everyMinutes(15).create();
  return "A 24 órás függő foglalások automatikus takarítása aktív.";
}

function expireOldPendingOrders() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try { expireOldPendingOrdersUnlocked(); }
  finally { lock.releaseLock(); }
}

function expireOldPendingOrdersUnlocked() {
  // A függő munkák nem járnak le automatikusan. Dávid minden beérkező munkáról maga dönt.
}

function expireOrder(order) {
  // Előbb a D1 holdot szabadítjuk fel; naptárhiba esetén a foglaltság nem vész el.
  syncBookingToWorker(order, "expired", "", "", "");
  const cal = CalendarApp.getCalendarById(CALENDAR_ID);
  if (order.tentativeEventId && !cal) throw new Error("A DHC naptár nem érhető el, a függő foglalás nem szabadítható fel biztonságosan.");
  if (order.tentativeEventId && cal) {
    const event = cal.getEventById(order.tentativeEventId);
    if (event) event.deleteEvent();
  }
  order.status = "expired";
  order.expiredAt = new Date().toISOString();
  order.tentativeEventId = "";
  PROP.setProperty("DHC_ORDER_" + order.id, JSON.stringify(order));
}

function withScriptLock(callback) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return callback(); }
  finally { lock.releaseLock(); }
}

function getRequestedDuration(summary) {
  const match = String(summary || "").match(/Becsült időtartam:\s*(\d{1,2})\s*óra/i);
  if (!match) return 6;
  return Math.max(1, Math.min(72, Number(match[1]) || 6));
}
function getOrder(id, token) {
  if (!id || !token) return null;
  const raw = PROP.getProperty("DHC_ORDER_" + id);
  if (!raw) return null;
  const order = JSON.parse(raw);
  return order.token === token ? order : null;
}
function validToken(id, token) { return !!getOrder(id, token); }
function formatProposal(p) {
  return "Dátum: " + p.date + "\nKezdés: " + p.time + "\nIdőtartam: " + p.duration + " óra" +
    (p.alternative ? "\nMásik lehetőség: " + p.alternative : "") + (p.note ? "\nMegjegyzés: " + p.note : "");
}
function extractLocation(s) { const m=s.match(/Település:\s*([^\n]+)/i); return m?m[1].trim():"Egyeztetés szerint"; }
function makeIcs(order, start, end) {
  const fmt=d=>Utilities.formatDate(d,"UTC","yyyyMMdd'T'HHmmss'Z'");
  const uid=Utilities.getUuid()+"@dhctakaritas.hu";
  const clean=s=>String(s||"").replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;").replace(/\r?\n/g,"\n");
  return "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//DHC//Idopont//HU\r\nBEGIN:VEVENT\r\nUID:"+uid+
    "\r\nDTSTAMP:"+fmt(new Date())+"\r\nDTSTART:"+fmt(start)+"\r\nDTEND:"+fmt(end)+
    "\r\nSUMMARY:"+clean("DHC takarítás")+
    "\r\nDESCRIPTION:"+clean("DHC Dirty House Cleaning - "+order.name+" - "+order.proposal.note)+
    "\r\nLOCATION:"+clean(extractLocation(order.summary))+"\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
}
function page(title, body) {
  return HtmlService.createHtmlOutput('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px Arial,sans-serif;max-width:680px;margin:30px auto;padding:0 18px;color:#18212b}h2{color:#102b46}label{display:block;margin:16px 0;font-weight:600}input,textarea{box-sizing:border-box;width:100%;padding:12px;margin-top:6px;border:1px solid #ccd3da;border-radius:8px;font:inherit}button{background:#102b46;color:white;border:0;border-radius:8px;padding:14px 20px;font-weight:700;font-size:16px}pre{white-space:pre-wrap;background:#f4f6f8;padding:14px;border-radius:8px}</style></head><body><h1>DHC Dirty House Cleaning</h1><h2>'+esc(title)+'</h2>'+body+'</body></html>');
}
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function escAttr(s){return esc(s).replace(/'/g,"&#39;");}
function output(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function testAuthorization() {
  GmailApp.getAliases();
  const cal=CalendarApp.getCalendarById(CALENDAR_ID);
  if(!cal) throw new Error("DHC naptár nem érhető el: "+CALENDAR_ID);
  return "Gmail és a DHC naptár engedélyezése rendben.";
}
