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
    if (headers["Access-Control-Allow-Origin"] === "null") {
      return json({ error: "Origin not allowed" }, 403, headers);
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
      if (!name || !phone || body.consent !== true) return json({ error: "Név, telefonszám és hozzájárulás szükséges." }, 400, headers);
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Az automatikus visszaigazoláshoz érvényes e-mail-cím szükséges." }, 400, headers);
      const summary = String(body.summary || "").slice(0, 5000);
      const transcript = JSON.stringify((Array.isArray(body.transcript) ? body.transcript : []).slice(-16)).slice(0, 12000);
      let leadId = null;
      try {
        const inserted = await env.DB.prepare("INSERT INTO leads (created_at,name,phone,email,summary,transcript,consent) VALUES (datetime('now'),?,?,?,?,?,1)")
          .bind(name, phone, email, summary, transcript).run();
        leadId = inserted.meta?.last_row_id || null;
        if (!leadId) throw new Error("D1 did not return the new lead ID.");
        if (!env.GOOGLE_AUTOMATION_URL || !env.GOOGLE_AUTOMATION_SECRET) {
          await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run();
          return json({ error: "A naptári visszaigazolás nincs teljesen konfigurálva." }, 503, headers);
        }
        const automation = await fetch(env.GOOGLE_AUTOMATION_URL, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action:"createPending", secret:env.GOOGLE_AUTOMATION_SECRET, leadId:String(leadId), name, phone, email, summary }),
          redirect: "follow", signal: AbortSignal.timeout(20000)
        });
        const result = await automation.json().catch(() => ({}));
        const calendarQueued = automation.ok && result.ok === true && Boolean(result.tentativeEventId);
        if (!calendarQueued) {
          await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run();
          console.error("Google automation rejected lead", automation.status, JSON.stringify(result).slice(0,1000));
          return json({ error: "Az ajánlatkérés naptári rögzítése nem sikerült. Kérjük, próbálja újra." }, 502, headers);
        }
        return json({ ok:true, calendarQueued:true }, 200, headers);
      } catch (error) {
        if (leadId) {
          try { await env.DB.prepare("DELETE FROM leads WHERE id=?").bind(leadId).run(); }
          catch (cleanupError) { console.error("Lead cleanup error", cleanupError?.message); }
        }
        console.error("D1 lead insert error", error?.message);
        return json({ error: "Az ajánlatkérés mentése nem sikerült." }, 500, headers);
      }
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
