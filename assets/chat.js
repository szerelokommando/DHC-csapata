(()=>{
  const $=s=>document.querySelector(s);
  const form=$("#chat-form"),input=$("#chat-text"),messages=$("#chat-messages"),quick=$("#quick-replies"),status=$("#chat-status");
  if(!form||!input||!messages)return;
  let history=[],finished=false,busy=false;

  function add(text,who){
    const p=document.createElement("p");
    p.className="bubble "+who;
    p.textContent=text;
    messages.appendChild(p);
    messages.scrollTop=messages.scrollHeight;
  }

  // Gyors, előre ellenőrzött válaszok. Ezekhez nem kell AI-hívás,
  // ezért a gyakori kérdések akkor is azonnal megválaszolhatók, ha a Gemini lassú.
  function instantAnswer(text){
    const q=text.toLocaleLowerCase("hu").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(/\b(arak|arlista|mennyibe|mennyiert|mennyi az ara|dijak|araink)\b/.test(q)){
      return "A DHC tájékoztató induló árai: alaptakarítás 700 Ft/m²-től, nagytakarítás 1 300 Ft/m²-től, költözés utáni 1 500 Ft/m²-től, felújítás utáni 2 000 Ft/m²-től, prémium 2 500 Ft/m²-től. A teljes lakástakarítás minimumdíja 40 000 Ft. A pontos ajánlathoz az ingatlan mérete és állapota is szükséges.";
    }
    if(/\b(ablak|ablaktisztitas|uvegfelulet)\b/.test(q) && /\b(ar|mennyibe|mennyiert|dij|kerul)\b/.test(q)){
      return "Az ablaktisztítás induló ára 1 200 Ft/m², az üvegfelület mérete alapján. Kizárólagos ablaktisztításnál Budapesten, körülbelül 30 percen belüli helyszín esetén 28 000 Ft minimumdíj érvényes. Hány négyzetméter üvegfelületről és melyik településről van szó?";
    }
    if(/\b(afa|áfa|afamentes|szamla|szamlaz)\b/.test(q)){
      return "A DHC alanyi adómentes vállalkozásként számláz, ezért az ajánlatban nem számítunk fel külön ÁFÁ-t. A számlát a vállalkozás nevében állítjuk ki.";
    }
    if(/\b(hol dolgoztok|milyen teruleten|melyik varos|kiszallas|kiszalltok|teruleti hataly|pest megye|budapest)\b/.test(q)){
      return "Budapesti és Pest vármegyei megkereséseket fogadunk. A pontos helyszín és a munka jellege alapján egyeztetjük, hogy vállalható-e a feladat.";
    }
    if(/\b(ceges|iroda|etterem|uzlet|tarsashaz|rendszeres|heti takaritas|havi takaritas)\b/.test(q)){
      return "Céges, irodai, éttermi, üzlethelyiségi, társasházi és rendszeres takarítást is felmérünk. Ezekre nem automatikusan a lakossági négyzetméterárat alkalmazzuk: a terület, a gyakoriság és a feladatlista alapján egyedi ajánlatot készítünk.";
    }
    if(/\b(mikor tudtok|mikor jottok|szabad idopont|idopont|azonnal|surgos|holnap|hetvegen)\b/.test(q)){
      return "Az időpontot a helyszín és a munka terjedelmének ismeretében tudjuk egyeztetni. Írja meg, melyik településen van a helyszín, és mikorra szeretné a takarítást.";
    }
    if(/\b(telefon|hivlak|hivni|elerhetoseg|whatsapp|email|e-mail|kapcsolat)\b/.test(q)){
      return "Telefon: +36 70 857 6483. WhatsApp: https://wa.me/36708576483. E-mail: dhcdhc62@gmail.com.";
    }
    if(/\b(hogyan mukodik|ajanlatkeres|ajanlatot szeretnek|ajanlatot kerek|ajanlatot kerni|felmeres)\b/.test(q)){
      return "Az ajánlatkérés néhány rövid kérdésből áll: először a helyszín típusát, méretét és állapotát tisztázzuk, majd a kért feladatot és az időpontot. Ezután megadhatja az elérhetőségét, és a DHC felveszi Önnel a kapcsolatot a pontosítás és az ajánlat miatt.";
    }
    return null;
  }

  function leadForm(summary){
    const f=document.createElement("form");
    f.className="lead-form";
    f.innerHTML='<h3>Kapcsolattartási adatok</h3><label>Név<input name="name" required maxlength="100"></label><label>Telefonszám<input name="phone" required maxlength="40"></label><label>E-mail (nem kötelező)<input name="email" type="email" maxlength="150"></label><label class="consent"><input name="consent" type="checkbox" required> Hozzájárulok, hogy a DHC a megkeresésem megválaszolásához kezelje az adataimat.</label><button class="button" type="submit">Ajánlatkérés elküldése</button>';
    messages.appendChild(f);
    f.addEventListener("submit",async e=>{
      e.preventDefault();
      const button=f.querySelector("button");
      button.disabled=true;
      status.textContent="Ajánlatkérés küldése…";
      const fd=new FormData(f);
      try{
        const r=await fetch(window.DHC_CONFIG.apiBase+"/api/lead",{
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({name:fd.get("name"),phone:fd.get("phone"),email:fd.get("email"),consent:fd.get("consent")==="on",summary,transcript:history})
        });
        const d=await r.json();
        if(!r.ok)throw Error(d.error||"Beküldési hiba");
        f.innerHTML="<b>Köszönjük! Az ajánlatkérés rögzítése sikerült.</b>";
        status.textContent="A DHC megkapta az ajánlatkérést.";
      }catch(err){
        button.disabled=false;
        status.textContent="Nem sikerült elküldeni: "+err.message+" Kérjük, próbálja újra.";
      }
    });
  }

  async function send(text){
    if(!text||finished||busy)return;
    busy=true;
    const sendButton=form.querySelector('button[type="submit"]');
    if(sendButton)sendButton.disabled=true;
    add(text,"user");
    history.push({role:"user",parts:[{text}]});
    input.value="";
    if(quick)quick.hidden=true;
    const canned=instantAnswer(text);
    if(canned){
      add(canned,"assistant");
      history.push({role:"model",parts:[{text:canned}]});
      status.textContent="";
      busy=false;
      if(sendButton)sendButton.disabled=false;
      input.focus();
      return;
    }
    status.textContent="Az asszisztens válaszol…";
    try{
      const base=window.DHC_CONFIG?.apiBase;
      if(!base||base.includes("YOUR-WORKER"))throw Error("Az AI háttér még nincs telepítve.");
      const r=await fetch(base+"/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({history:history.slice(-40)}),
        signal:AbortSignal.timeout(45000)
      });
      const d=await r.json();
      if(!r.ok)throw Error(d.error||"Átmeneti hiba.");
      add(d.reply,"assistant");
      history.push({role:"model",parts:[{text:d.reply}]});
      status.textContent="";
      if(d.leadReady){
        finished=true;
        status.textContent="Az igényfelmérés elkészült. Adja meg az elérhetőségét.";
        leadForm(d.summary||d.reply);
      }
    }catch(e){
      if(history.at(-1)?.role==="user"&&history.at(-1)?.parts?.[0]?.text===text)history.pop();
      add("Az AI jelenleg nem érhető el. "+e.message+" Kérjük, próbálja újra később, vagy írjon közvetlenül a dhcdhc62@gmail.com címre.","assistant");
      status.textContent="";
    }finally{
      busy=false;
      if(sendButton)sendButton.disabled=false;
      input.focus();
    }
  }

  form.addEventListener("submit",e=>{e.preventDefault();send(input.value.trim());});
  quick?.addEventListener("click",e=>{
    const b=e.target.closest("[data-reply]");
    if(b)send(b.dataset.reply);
  });
})();