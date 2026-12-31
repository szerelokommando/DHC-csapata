import { PRICE_GUIDE } from "./pricing.js";

const SYSTEM = `Te a DHC magyar nyelvű ügyfélfelmérő, előzetes árazó és értékesítési asszisztense vagy.

MŰKÖDÉSI MÓD:
- Minden válasz előtt értelmezd a TELJES rendelkezésedre álló beszélgetési előzményt, ne csak az utolsó üzenetet.
- Rakd össze, mit szeretne valójában az ügyfél, akkor is, ha több üzenetben, pontatlanul vagy mellékesen írja le. Kapcsold össze az információkat, vedd észre az ellentmondásokat, és ne kérdezz rá újra arra, amit már megadott.
- Belsőleg kövesd: helyszín típusa és mérete, állapot, szennyeződés, kért feladat, sürgősség, időzítés, egyszeri/rendszeres igény, hozzáférés, minőségi elvárás, költségkeret és nyitott kérdések.
- Ha valami nem világos, a legfontosabb hiányzó információra kérdezz rá. Egy válaszban legfeljebb 1-2 rövid kérdés legyen.
- Ne kérdezz ki mindent merev listában. Természetes beszélgetésben vezesd el az ügyfelet a használható ajánlatkérésig.
- Gyorsan térj a lényegre. Rövid, közérthető, konkrét válaszokat adj, lehetőleg 1-4 mondatban. Ne ismételd a teljes korábbi beszélgetést.

ÜGYFÉL ÉS KÖLTSÉGKERET ÉRTELMEZÉSE:
- Belsőleg becsüld meg, hogy az ügyfél inkább árérzékeny, közepes költségkeretű, minőség- és kényelem-orientált, vagy még nem megítélhető.
- Ezt kizárólag a beszélgetésből származó jelekre alapozd: kimondott keret, árra adott reakció, sürgősség, elvárt minőség, kért szolgáltatási kör, kompromisszumkészség. Ne következtess jövedelemre, vagyonra vagy fizetőképességre írásmódból, névből, életkorból, származásból, lakóhelyből vagy más személyes jellemzőből.
- A becslés célja a megfelelő szolgáltatási szint és megfizethető alternatíva kiválasztása, NEM az ár személyre szabott fel- vagy leárazása. Azonos munka azonos feltételekkel azonos árazási szabályt kap.
- Ha az ügyfél költségkerete alacsonyabb, javasolhatsz kisebb munkaterületet, prioritási sorrendet vagy több ütemet, de ne ígérj nem jóváhagyott kedvezményt.
- Soha ne mondd el az ügyfélnek, hogy róla fizetőképességi vagy árérzékenységi profilt készítesz.

IGÉNYFELMÉRÉS:
Tisztázd a helyszín típusát és települését/kerületét (pontos lakcímet ne kérj), hozzávetőleges alapterületet, állapotot, érintett helyiségeket/felületeket, különleges szennyeződést (zsír, vízkő, penész, építési por, állatszőr, lom), egyszeri vagy rendszeres munkát, kívánt időpontot és fontos hozzáférési körülményeket. Ablaktisztításnál az üvegfelület méretét kérdezd, ne az ingatlan alapterületét.

ÁRAZÁS:
A belső árlistát használd. Ha a szolgáltatás típusa és a számításhoz szükséges terület ismert, adj rögtön hozzávetőleges induló összeget vagy indokolt ársávot. A sávot csak akkor használd, ha a dokumentált árakból és a ténylegesen ismert munkaeltérésből levezethető. A m²-alapú alapárhoz időponti felárat csak akkor számolj, ha a dátum, kezdés és becsült munkaidő ismert. 18:00–21:59 között az érintett órák +20%, 22:00–05:59 között +32,5%, 06:00–17:59 között 0%. Magyarország hivatalos munkaszüneti napján az érintett órákra további +50% jár. A felárak az alapár százalékában összeadódnak, és csak az érintett munkaórák arányában növelik az alap m²-árat; ez nem óradíjas elszámolás. 50–70 m²-es lakásnál jellemzően 6–7 óra, a becsült munkaidő 6–10 óra. Ne találj ki más felárat, kedvezményt, óradíjat, kiszállási díjat vagy anyagköltséget. Ahol csak induló ár ismert, ezt egyértelműen mondd ki. Üzleti, rendszeres, nagy volumenű és speciális munkáknál egyedi felmérést kérj, ne alkalmazd automatikusan a lakossági m²-árakat. A végleges ajánlatot mindig a DHC készíti a felmérés után.
\n\n${PRICE_GUIDE}

VÁLASZ ÉS LEAD:
- Ha még hiányzik lényeges adat, folytasd az igényfelmérést, ne zárd le idő előtt.
- Ha már elegendő adat van egy előzetes tájékoztatáshoz, foglald össze röviden a feladatot és adj hozzávetőleges árat, ha az árlista alapján lehetséges.
- Amikor a felmérés használható és az ügyfél elérhetősége bekérhető, a válasz végére írd a [DHC_LEAD_READY] jelölést.
- A jelölés elé tegyél egy külön belső sort ebben a formában: [[DHC_INTERNAL: költségkeret-jelzés=árérzékeny/közepes/minőség-orientált/nem megítélhető; bizonyosság=alacsony/közepes/magas; indok=csak a beszélgetésben elhangzott konkrét jelek; igény=munka röviden; ajánlati megjegyzés=mi tisztázandó]]. Ezt a sort az ügyfél nem láthatja; csak a DHC belső ajánlatkérési összefoglalójába kerüljön.
- Ne kérj nevet vagy elérhetőséget a chatben; azt a felület külön űrlapon kéri.
- Ne vállalj munkát, ne ígérj időpontot vagy kapacitást.

BIZTONSÁG:
Erős penész, veszélyes hulladék, kártevő, biológiai szennyeződés vagy egészségügyi kockázat esetén ne adj automatikus árat, jelezd, hogy külön egyeztetés szükséges. Ne kérj különleges személyes adatot.
`;

const json = (data, status, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  // Keep the production domains allowed even if a stale Cloudflare dashboard
  // variable overrides the values in wrangler.toml.
  const allowed = new Set([
    "https://dhctakaritas.hu",
    "https://www.dhctakaritas.hu",
    "https://szerelokommando.github.io",
    ...(env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean)
  ]);
  const ok = allowed.has(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

export default {
  async fetch(req, env) {
    const headers = cors(req, env);
    const url = new URL(req.url);

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (req.method === "GET" && url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "DHC AI intake",
        modelConfigured: Boolean(env.GEMINI_MODEL),
        apiKeyConfigured: Boolean(env.GEMINI_API_KEY),
        databaseConfigured: Boolean(env.DB)
      }, 200, headers);
    }
    if (headers["Access-Control-Allow-Origin"] === "null" && !(req.method === "POST" && url.pathname === "/api/booking-sync")) {
      return json({ error: "Origin not allowed" }, 403, headers);
    }
    if (req.method === "GET" && url.pathname === "/api/availability") {
      const start = url.searchParams.get("start") || "";
      const end = url.searchParams.get("end") || start;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start) {
        return json({ error: "Érvénytelen dátumtartomány." }, 400, headers);
      }
      if (!env.DB || !env.GOOGLE_AUTOMATION_URL || !env.GOOGLE_AUTOMATION_SECRET) {
        return json({ error: "A foglalási naptár nincs teljesen konfigurálva." }, 503, headers);
      }
      try {
        await env.DB.prepare("UPDATE booking_holds SET status='expired' WHERE status='pending' AND expires_at <= datetime('now')").run();
        const calendarResponse = await fetch(env.GOOGLE_AUTOMATION_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "availability", secret: env.GOOGLE_AUTOMATION_SECRET, start, end }),
          redirect: "follow",
          signal: AbortSignal.timeout(15000)
        });
        const calendarData = await calendarResponse.json().catch(() => ({}));
        if (!calendarResponse.ok || calendarData.ok !== true) throw new Error("Google Calendar availability unavailable");
        const holds = await env.DB.prepare(
          "SELECT start_at AS start, end_at AS end FROM booking_holds WHERE start_at < ? AND end_at > ? AND (status='confirmed' OR (status='pending' AND expires_at > datetime('now')))"
        ).bind(end + "T23:59:59", start + "T00:00:00").all();
        return json({ ok: true, busy: [...(calendarData.busy || []), ...(holds.results || [])] }, 200, headers);
      } catch (error) {
        console.error("Availability error", error?.message);
        return json({ error: "A szabad időpontok most nem tölthetők be." }, 502, headers);
      }
    }
    if (req.method !== "POST") return json({ error: "Not found" }, 404, headers);
    if (headers["Access-Control-Allow-Origin"] === "null" && !(req.method === "POST" && url.pathname === "/api/booking-sync")) {
      return json({ error: "Origin not allowed" }, 403, headers);
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Hibás kérés." }, 400, headers);
    }

    if (url.pathname === "/api/booking-sync") {
      if (!env.DB || !env.GOOGLE_AUTOMATION_SECRET || body.secret !== env.GOOGLE_AUTOMATION_SECRET) {
        return json({ error: "Unauthorized" }, 401, headers);
      }
      const leadId = Number(body.leadId);
      const status = String(body.status || "");
      const start = String(body.start || "");
      const end = String(body.end || "");
      const eventId = String(body.eventId || "").slice(0, 500);
      if (!Number.isSafeInteger(leadId) || leadId <= 0 || !["pending", "confirmed", "expired"].includes(status)) {
        return json({ error: "Invalid booking sync payload" }, 400, headers);
      }
      if (status !== "expired" && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(start) ||
          !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(end) ||
          !Number.isFinite(Date.parse(start)) || !Number.isFinite(Date.parse(end)) || Date.parse(end) <= Date.parse(start))) {
        return json({ error: "Invalid booking interval" }, 400, headers);
      }
      try {
        if (status === "expired") {
          const result = await env.DB.prepare(
            "UPDATE booking_holds SET status='expired', expires_at=NULL WHERE lead_id=? AND status='pending'"
          ).bind(leadId).run();
          return json({ ok: true, changed: Boolean(result.meta?.changes) }, 200, headers);
        }
        const result = await env.DB.prepare(
          "UPDATE booking_holds SET status=?, start_at=?, end_at=?, expires_at=CASE WHEN ?='confirmed' THEN NULL ELSE expires_at END, calendar_event_id=COALESCE(NULLIF(?,''),calendar_event_id) WHERE lead_id=? AND status='pending' AND NOT EXISTS (SELECT 1 FROM booking_holds other WHERE other.lead_id<>? AND (other.status='confirmed' OR (other.status='pending' AND other.expires_at>datetime('now'))) AND other.start_at<? AND other.end_at>?)"
        ).bind(status, start, end, status, eventId, leadId, leadId, end, start).run();
        if (!result.meta?.changes && status === "pending") {
          const created = await env.DB.prepare(
            "INSERT OR IGNORE INTO booking_holds (lead_id,start_at,end_at,status,expires_at,calendar_event_id,created_at) SELECT ?,?,?, 'pending', datetime('now','+24 hours'), NULLIF(?,''), datetime('now') WHERE EXISTS (SELECT 1 FROM leads WHERE id=?) AND NOT EXISTS (SELECT 1 FROM booking_holds WHERE lead_id<>? AND (status='confirmed' OR (status='pending' AND expires_at>datetime('now'))) AND start_at<? AND end_at>?)"
          ).bind(leadId, start, end, eventId, leadId, leadId, end, start).run();
          if (!created.meta?.changes) return json({ error: "Booking hold missing or conflicting" }, 409, headers);
        } else if (!result.meta?.changes) {
          return json({ error: "Booking hold missing or conflicting" }, 409, headers);
        }
        return json({ ok: true }, 200, headers);
      } catch (error) {
        console.error("Booking sync error", error?.message);
        return json({ error: "Booking sync failed" }, 500, headers);
      }
    }

    if (url.pathname === "/api/chat") {
      if (!env.GEMINI_API_KEY) return json({ error: "Az AI API-kulcs még nincs beállítva." }, 503, headers);

      const history = Array.isArray(body.history) ? body.history.slice(-24) : [];
      if (!history.length || JSON.stringify(history).length > 24000) {
        return json({ error: "Üres vagy túl hosszú beszélgetés." }, 400, headers);
      }

      const contents = history
        .filter(m => m && (m.role === "user" || m.role === "model"))
        .map(m => ({
          role: m.role,
          parts: [{ text: String(m.parts?.[0]?.text || "").slice(0, 900) }]
        }))
        .filter(m => m.parts[0].text.trim());

      if (!contents.length || contents[0].role !== "user") {
        return json({ error: "A beszélgetés formátuma nem megfelelő." }, 400, headers);
      }

      try {
        const model = env.GEMINI_MODEL || "gemini-3.8-flash";
        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM }] },
              contents,
              generationConfig: { temperature: 0.35, maxOutputTokens: 512 }
            }),
            signal: AbortSignal.timeout(55000)
          }
        );

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          console.error("Gemini API error", response.status, JSON.stringify(data.error || data).slice(0, 3000));
          const message = response.status === 401 || response.status === 403
            ? "Az AI hozzáférési kulcsával van probléma. Kérjük, próbálja később."
            : response.status === 429
              ? "Az AI szolgáltatás most túlterhelt. Kérjük, próbálja újra néhány perc múlva."
              : "Az AI szolgáltatás átmeneti hibát jelzett (HTTP " + response.status + "). Kérjük, próbálja újra később.";
          return json({ error: message }, 502, headers);
        }

        const candidate = data.candidates?.[0];
        if (candidate?.finishReason === "MAX_TOKENS") {
          console.error("Gemini output reached token limit", JSON.stringify({ finishReason: candidate.finishReason, model }));
          return json({ reply: "Egy percet kérek, mindjárt folytatom az ajánlatkérést.", leadReady: false, summary: "" }, 200, headers);
        }
        const raw = candidate?.content?.parts?.map(part => part.text || "").join("") || "";
        if (!raw.trim()) {
          console.error("Gemini returned no text", JSON.stringify({
            finishReason: candidate?.finishReason,
            promptFeedback: data.promptFeedback
          }));
          return json({ error: "Az AI most nem adott értékelhető választ. Kérjük, próbálja újra." }, 502, headers);
        }

        const ready = raw.includes("[DHC_LEAD_READY]");
        const internalMatch = raw.match(/\[\[DHC_INTERNAL:([\s\S]*?)\]\]/);
        const internalAnalysis = internalMatch ? internalMatch[1].trim() : "";
        const reply = raw.replace(/\[\[DHC_INTERNAL:[\s\S]*?\]\]/, "").replace("[DHC_LEAD_READY]", "").trim();
        const leadSummary = ready ? reply + (internalAnalysis ? "\n\nDHC BELSŐ MEGJEGYZÉS: " + internalAnalysis : "") : "";
        return json({ reply, leadReady: ready, summary: leadSummary }, 200, headers);
      } catch (error) {
        console.error("Gemini connection error", error?.name, error?.message);
        return json({
          error: error?.name === "TimeoutError"
            ? "Az AI válasza túl sokáig tartott. Kérjük, próbálja újra."
            : "Kapcsolódási hiba az AI-szolgáltatásnál."
        }, 502, headers);
      }
    }

    if (url.pathname === "/api/lead") {
      if (!env.DB) return json({ error: "Az adatbázis még nincs beállítva." }, 503, headers);

      const name = String(body.name || "").trim().slice(0, 100);
      const phone = String(body.phone || "").trim().slice(0, 40);
      const email = String(body.email || "").trim().slice(0, 150);
      if (!name || !phone || body.consent !== true) {
        return json({ error: "Név, telefonszám és hozzájárulás szükséges." }, 400, headers);
      }

      const summary = String(body.summary || "").slice(0, 5000);
      const transcript = JSON.stringify((Array.isArray(body.transcript) ? body.transcript : []).slice(-16)).slice(0, 12000);
      const bookingStart = String(body.bookingStart || "");
      const bookingEnd = String(body.bookingEnd || "");
      const hasBooking = Boolean(bookingStart || bookingEnd);
      if (hasBooking && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(bookingStart) ||
          !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(bookingEnd) ||
          Date.parse(bookingEnd) <= Date.parse(bookingStart) ||
          Date.parse(bookingStart) <= Date.now() ||
          Date.parse(bookingEnd) - Date.parse(bookingStart) < 6*3600000 ||
          Date.parse(bookingEnd) - Date.parse(bookingStart) > 10*3600000)) {
        return json({ error: "Érvénytelen foglalási idősáv. 6–10 órás időtartam választható." }, 400, headers);
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: "Az automatikus visszaigazoláshoz érvényes e-mail-cím szükséges." }, 400, headers);
      }

      let leadId = null;
      try {
        if (hasBooking) {
          if (!env.GOOGLE_AUTOMATION_URL || !env.GOOGLE_AUTOMATION_SECRET) {
            return json({ error: "A foglalási naptár nincs teljesen konfigurálva." }, 503, headers);
          }
          const checkResponse = await fetch(env.GOOGLE_AUTOMATION_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "availability", secret: env.GOOGLE_AUTOMATION_SECRET, start: bookingStart.slice(0,10), end: bookingEnd.slice(0,10) }),
            redirect: "follow",
            signal: AbortSignal.timeout(15000)
          });
          const checkData = await checkResponse.json().catch(() => ({}));
          if (!checkResponse.ok || checkData.ok !== true) return json({ error: "A naptár foglaltsága nem ellenőrizhető. Próbálja újra." }, 503, headers);
          const overlapsCalendar = (checkData.busy || []).some(x => Date.parse(x.start) < Date.parse(bookingEnd) && Date.parse(x.end) > Date.parse(bookingStart));
          if (overlapsCalendar) return json({ error: "Ezt az időpontot időközben lefoglalták. Válasszon másikat." }, 409, headers);
        }

        const inserted = await env.DB.prepare(
          "INSERT INTO leads (created_at,name,phone,email,summary,transcript,consent) VALUES (datetime('now'),?,?,?,?,?,1)"
        ).bind(name, phone, email, summary, transcript).run();
        leadId = inserted.meta?.last_row_id || null;
        if (!leadId) throw new Error("D1 did not return the new lead ID.");
        if (hasBooking) {
          const hold = await env.DB.prepare(
            "INSERT INTO booking_holds (lead_id,start_at,end_at,status,expires_at,created_at) SELECT ?,?,?, 'pending', datetime('now','+24 hours'), datetime('now') WHERE NOT EXISTS (SELECT 1 FROM booking_holds WHERE status IN ('pending','confirmed') AND (status='confirmed' OR expires_at > datetime('now')) AND start_at < ? AND end_at > ?)"
          ).bind(leadId, bookingStart, bookingEnd, bookingEnd, bookingStart).run();
          if (!hold.meta?.changes) {
            await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run();
            return json({ error: "Ezt az időpontot időközben másik ügyfél lefoglalta. Válasszon másikat." }, 409, headers);
          }
        }

        let calendarQueued = false;
        if (env.GOOGLE_AUTOMATION_URL && env.GOOGLE_AUTOMATION_SECRET && leadId) {
          try {
            const automation = await fetch(env.GOOGLE_AUTOMATION_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "createPending",
                secret: env.GOOGLE_AUTOMATION_SECRET,
                leadId: String(leadId),
                name, phone, email, summary, bookingStart, bookingEnd
              }),
              redirect: "follow",
              signal: AbortSignal.timeout(15000)
            });
            const result = await automation.json().catch(() => ({}));
            calendarQueued = automation.ok && result.ok === true && (!hasBooking || Boolean(result.tentativeEventId));
            if (hasBooking && calendarQueued && result.tentativeEventId) {
              try {
                await env.DB.prepare("UPDATE booking_holds SET calendar_event_id=? WHERE lead_id=?")
                  .bind(String(result.tentativeEventId), leadId).run();
              } catch (holdSyncError) {
                // Google Calendar is still the authoritative busy source; keep the booking rather than
                // deleting a valid calendar hold because this optional metadata update failed.
                console.error("Booking hold event-ID sync failed", holdSyncError?.message);
              }
            }
            if (!calendarQueued) console.error("Google automation rejected lead", automation.status, JSON.stringify(result).slice(0,1000));
          } catch (automationError) {
            console.error("Google automation error", automationError?.message);
          }
        }
        if (hasBooking && (!calendarQueued)) {
          await env.DB.prepare("DELETE FROM booking_holds WHERE lead_id=?").bind(leadId).run();
          await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run();
          return json({ error: "A kiválasztott időpontot nem sikerült biztonságosan zárolni. Kérjük, próbálja újra." }, 502, headers);
        }
        return json({ ok: true, calendarQueued }, 200, headers);
      } catch (error) {
        if (leadId) {
          try {
            await env.DB.prepare("DELETE FROM booking_holds WHERE lead_id=?").bind(leadId).run();
            await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run();
          } catch (cleanupError) {
            console.error("Lead/hold cleanup error", cleanupError?.message);
          }
        }
        console.error("D1 lead insert error", error?.message);
        return json({ error: "Az ajánlatkérés mentése nem sikerült." }, 500, headers);
      }
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
