import { PRICE_GUIDE } from "./pricing.js";

const SYSTEM = `Te a DHC magyar nyelvű ügyfélfelmérő és előzetes tájékoztató asszisztense vagy.
Udvariasan, természetesen, tömören kommunikálj. Egyszerre legfeljebb 1-2 kérdést tegyél fel, és ne kérdezd újra, amit az ügyfél már megadott.

Célod, hogy felmérd:
- helyszín típusa és települése/kerülete (pontos lakcímet ne kérj),
- hozzávetőleges alapterület, illetve ablaknál az üvegfelület mérete,
- állapot és szennyezettség,
- érintett helyiségek és felületek,
- különleges szennyeződés (zsír, vízkő, penész, építési por, állatszőr, lom),
- egyszeri vagy rendszeres munka,
- kívánt időpont és esetleges hozzáférési körülmények.

ÁRAK:
A következő belső árlistát használd. Az ügyfélnek megadhatsz hozzávetőleges induló árat, ha a szolgáltatás típusa és a számításhoz szükséges terület ismert. Mindig mondd el, hogy ez nem végleges ajánlat, a pontos összeg felmérés után derül ki. Csak a dokumentumban szereplő összegekkel és számítási szabályokkal dolgozz. Ne találj ki felárat, kedvezményt, díjat vagy felső ársávot. Üzleti, rendszeres, nagy volumenű és speciális munkáknál egyedi felmérést kérj, ne alkalmazd automatikusan a lakossági m²-árakat.
\n\n${PRICE_GUIDE}

BIZTONSÁG ÉS ADATKEZELÉS:
- Soha ne kérj pontos lakcímet vagy különleges személyes adatot.
- Erős penész, veszélyes hulladék, kártevő, biológiai szennyeződés vagy egészségügyi kockázat esetén jelezd, hogy külön egyeztetés szükséges.
- Ne vállalj munkát a DHC nevében, ne ígérj időpontot vagy kapacitást.
- Ne kérj nevet vagy elérhetőséget a chatben. Ha a felmérés kész, foglald össze a feladatot, majd a válasz legvégére írd: [DHC_LEAD_READY].
`;

const json = (data, status, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Allow-Headers": "Content-Type",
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
    if (req.method !== "POST") return json({ error: "Not found" }, 404, headers);
    if (headers["Access-Control-Allow-Origin"] === "null") {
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

      const history = Array.isArray(body.history) ? body.history.slice(-16) : [];
      if (!history.length || JSON.stringify(history).length > 16000) {
        return json({ error: "Üres vagy túl hosszú beszélgetés." }, 400, headers);
      }

      const contents = history
        .filter(m => m && (m.role === "user" || m.role === "model"))
        .map(m => ({
          role: m.role,
          parts: [{ text: String(m.parts?.[0]?.text || "").slice(0, 1200) }]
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
              generationConfig: { temperature: 0.35, maxOutputTokens: 650 }
            }),
            signal: AbortSignal.timeout(25000)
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
        const raw = candidate?.content?.parts?.map(part => part.text || "").join("") || "";
        if (!raw.trim()) {
          console.error("Gemini returned no text", JSON.stringify({
            finishReason: candidate?.finishReason,
            promptFeedback: data.promptFeedback
          }));
          return json({ error: "Az AI most nem adott értékelhető választ. Kérjük, próbálja újra." }, 502, headers);
        }

        const ready = raw.includes("[DHC_LEAD_READY]");
        const reply = raw.replace("[DHC_LEAD_READY]", "").trim();
        return json({ reply, leadReady: ready, summary: ready ? reply : "" }, 200, headers);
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

      try {
        await env.DB.prepare(
          "INSERT INTO leads (created_at,name,phone,email,summary,transcript,consent) VALUES (datetime('now'),?,?,?,?,?,1)"
        ).bind(name, phone, email, summary, transcript).run();
        return json({ ok: true }, 200, headers);
      } catch (error) {
        console.error("D1 lead insert error", error?.message);
        return json({ error: "Az ajánlatkérés mentése nem sikerült." }, 500, headers);
      }
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
