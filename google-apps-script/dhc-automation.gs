/**
 * DHC ingyenes Google-naptár + Gmail automatizálás.
 * Telepítés: Apps Script projekt > Script Properties:
 * DHC_AUTOMATION_SECRET = ugyanaz az érték, mint a Cloudflare GOOGLE_AUTOMATION_SECRET
 * DHC_CALENDAR_IDS = david.varadi7146@gmail.com,dhcdhc62@gmail.com
 * Web App deployment: Execute as Me, access Anyone.
 */
const PROP = PropertiesService.getScriptProperties();
const CALENDAR_IDS = (PROP.getProperty("DHC_CALENDAR_IDS") || "david.varadi7146@gmail.com,dhcdhc62@gmail.com")
  .split(",").map(x => x.trim()).filter(Boolean);
const ADMIN_EMAIL = "dhcdhc62@gmail.com";

function doPost(e) {
  try {
    const data = JSON.parse((e.postData && e.postData.contents) || "{}");
    if (data.secret !== PROP.getProperty("DHC_AUTOMATION_SECRET")) {
      return output({ ok: false, error: "unauthorized" });
    }
    if (data.action !== "createPending") return output({ ok: false, error: "unknown_action" });
    return output(createPending(data));
  } catch (err) {
    console.error(err);
    return output({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const id = String((e.parameter && e.parameter.id) || "");
  const token = String((e.parameter && e.parameter.token) || "");
  if (!id || !token) return HtmlService.createHtmlOutput("Érvénytelen hivatkozás.");
  const key = "DHC_ORDER_" + id;
  const raw = PROP.getProperty(key);
  if (!raw) return HtmlService.createHtmlOutput("A megrendelés nem található vagy már feldolgoztuk.");
  const order = JSON.parse(raw);
  if (order.token !== token) return HtmlService.createHtmlOutput("Érvénytelen vagy lejárt hivatkozás.");
  if (order.status === "confirmed") return HtmlService.createHtmlOutput("Ezt a megrendelést már visszaigazoltuk.");
  try {
    order.status = "confirmed";
    order.confirmedAt = new Date().toISOString();
    order.calendarEventIds.forEach((eventId, i) => {
      const event = CalendarApp.getCalendarById(CALENDAR_IDS[i]).getEventById(eventId);
      if (event) {
        event.setTitle("DHC | VISSZAIGAZOLT MEGRENDELÉS | " + order.name + " | " + order.location);
        event.setDescription(order.summary + "\n\nStátusz: VISSZAIGAZOLT. Ez adminisztratív bejegyzés; a tényleges munkavégzés dátumát/időpontját a naptárban külön kell beállítani.");
      }
    });
    PROP.setProperty(key, JSON.stringify(order));
    GmailApp.sendEmail(order.email, "Köszönjük, hogy a DHC-t választotta!", 
      "Kedves " + order.name + "!\n\nKöszönjük, hogy minket választott! Megrendelését a DHC visszaigazolta. A pontos munkavégzési időpontot külön egyeztetjük Önnel.\n\nÜdvözlettel:\nDHC csapata\n+36 70 857 6483",
      { name: "DHC Dirty House Cleaning", replyTo: ADMIN_EMAIL });
    return HtmlService.createHtmlOutput("<h2>A megrendelés visszaigazolva.</h2><p>A naptárbejegyzések frissültek, az ügyfél automatikus e-mailt kapott.</p>");
  } catch (err) {
    console.error(err);
    return HtmlService.createHtmlOutput("A visszaigazolás közben hiba történt: " + String(err));
  }
}

function createPending(data) {
  const id = String(data.leadId);
  const key = "DHC_ORDER_" + id;
  if (PROP.getProperty(key)) return { ok: true, duplicate: true };
  const token = Utilities.getUuid() + Utilities.getUuid();
  const today = new Date();
  const title = "DHC | VISSZAIGAZOLÁSRA VÁR | " + data.name;
  const description = String(data.summary || "") +
    "\n\nStátusz: VISSZAIGAZOLÁSRA VÁR. Ez adminisztratív beérkezési jelzés, nem munkavégzési időpont. A tényleges dátumot/időpontot egyeztetés után állítsátok be.";
  const eventIds = [];
  CALENDAR_IDS.forEach(calendarId => {
    const calendar = CalendarApp.getCalendarById(calendarId);
    if (!calendar) throw new Error("Nem érhető el a naptár: " + calendarId);
    const event = calendar.createAllDayEvent(title, today, { description });
    eventIds.push(event.getId());
  });
  const order = {
    id, token, name: String(data.name || ""), phone: String(data.phone || ""),
    email: String(data.email || ""), summary: String(data.summary || ""),
    location: extractLocation(String(data.summary || "")),
    status: "pending", createdAt: new Date().toISOString(), calendarEventIds: eventIds
  };
  PROP.setProperty(key, JSON.stringify(order));
  const confirmUrl = ScriptApp.getService().getUrl() + "?id=" + encodeURIComponent(id) + "&token=" + encodeURIComponent(token);
  GmailApp.sendEmail(ADMIN_EMAIL, "Új DHC megrendelés vár visszaigazolásra", 
    "Új, teljesen kitöltött ajánlatkérés érkezett.\n\n" + order.summary +
    "\n\nHa a DHC vállalja a munkát, a visszaigazoláshoz nyisd meg ezt a biztonságos hivatkozást:\n" + confirmUrl +
    "\n\nA visszaigazolás után az ügyfél automatikusan megkapja a köszönő e-mailt.",
    { name: "DHC weboldal", replyTo: ADMIN_EMAIL });
  return { ok: true, pending: true };
}

function extractLocation(summary) {
  const match = summary.match(/Település:\s*([^\n]+)/i);
  return match ? match[1].trim() : "helyszín egyeztetés alatt";
}
function output(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function testAuthorization() {
  GmailApp.getAliases();
  CALENDAR_IDS.forEach(id => {
    const c = CalendarApp.getCalendarById(id);
    if (!c) throw new Error("Naptár nem elérhető: " + id);
  });
  return "Gmail és mindkét naptár engedélyezése rendben.";
}
