(()=>{ 
  const year=document.querySelector("[data-year]");
  if(year) year.textContent=new Date().getFullYear();

  const menuButton=document.querySelector(".menu");
  const nav=document.querySelector("header nav");
  if(menuButton&&nav){
    const close=()=>{nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");};
    menuButton.setAttribute("aria-expanded","false");
    menuButton.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));});
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
    document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
    document.addEventListener("click",e=>{if(!nav.contains(e.target)&&!menuButton.contains(e.target))close();});
  }

  const GA_ID="G-RBW9EQS3GP";
  const CONSENT_KEY="dhc_cookie_consent_v1";
  let consent=null;
  try{consent=JSON.parse(localStorage.getItem(CONSENT_KEY)||"null");}catch(_){}
  let analyticsLoaded=false;
  const hasConsent=()=>!!(consent&&consent.analytics===true);

  function sendEvent(name,params={}){
    if(!analyticsLoaded||!hasConsent()||typeof window.gtag!=="function")return;
    window.gtag("event",name,params);
  }

  function loadAnalytics(){
    if(analyticsLoaded||!hasConsent())return;
    analyticsLoaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag("consent","default",{
      analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",
      ad_personalization:"denied",functionality_storage:"granted",
      security_storage:"granted",wait_for_update:500
    });
    window.gtag("consent","update",{analytics_storage:"granted"});
    window.gtag("js",new Date());
    window.gtag("config",GA_ID,{send_page_view:true,anonymize_ip:true});
    const script=document.createElement("script");
    script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function saveConsent(analytics){
    consent={necessary:true,analytics:!!analytics,updatedAt:new Date().toISOString(),version:1};
    try{localStorage.setItem(CONSENT_KEY,JSON.stringify(consent));}catch(_){}
    if(analytics)loadAnalytics();
    else if(analyticsLoaded&&typeof window.gtag==="function")window.gtag("consent","update",{analytics_storage:"denied"});
    closeBanner();
  }

  let banner=null;
  function closeBanner(){if(banner){banner.remove();banner=null;}}
  function openBanner(){
    if(banner)return;
    banner=document.createElement("section");
    banner.className="dhc-cookie-banner";
    banner.setAttribute("role","dialog");
    banner.setAttribute("aria-label","Süti beállítások");
    banner.innerHTML='<div class="dhc-cookie-copy"><strong>Adatvédelem és sütik</strong><p>A weboldal működéséhez szükséges technológiákat használunk. Google Analytics látogatottságmérést csak akkor indítunk, ha engedélyezed. A beállítás később módosítható.</p><a href="/suti-tajekoztato.html">Részletes süti tájékoztató</a></div><div class="dhc-cookie-actions"><button type="button" class="dhc-cookie-reject">Csak szükséges</button><button type="button" class="dhc-cookie-accept">Analitika engedélyezése</button></div>';
    document.body.appendChild(banner);
    banner.querySelector(".dhc-cookie-reject").addEventListener("click",()=>saveConsent(false));
    banner.querySelector(".dhc-cookie-accept").addEventListener("click",()=>saveConsent(true));
  }

  const legalLinks=document.querySelector(".legal-links");
  if(legalLinks&&!legalLinks.querySelector(".dhc-cookie-settings")){
    const settings=document.createElement("button");
    settings.type="button";settings.className="dhc-cookie-settings";settings.textContent="Süti beállítások";
    settings.addEventListener("click",openBanner);
    legalLinks.appendChild(settings);
  }

  if(hasConsent())loadAnalytics();
  else if(!consent)openBanner();

  document.addEventListener("click",event=>{
    const link=event.target.closest("a");
    if(!link)return;
    const href=link.getAttribute("href")||"";
    if(href.startsWith("tel:"))sendEvent("dhc_contact_click",{method:"phone"});
    else if(href.includes("wa.me"))sendEvent("dhc_contact_click",{method:"whatsapp"});
    else if(href.startsWith("mailto:"))sendEvent("dhc_contact_click",{method:"email"});
    else if(href.toLowerCase().includes("ajanlatkeres"))sendEvent("dhc_quote_click",{link_url:link.href});
  });

  window.addEventListener("dhc:lead-submitted",event=>sendEvent("generate_lead",{form_name:"quote_request",calendar_queued:!!(event.detail&&event.detail.calendarQueued)}));

  if(location.pathname.toLowerCase().includes("ajanlatkeres")){
    sendEvent("dhc_quote_form_view",{page_path:location.pathname});
    let started=false;
    document.addEventListener("input",event=>{
      if(!started&&event.target.matches("input,select,textarea")){
        started=true;sendEvent("dhc_quote_form_start",{page_path:location.pathname});
      }
    });
    document.addEventListener("submit",event=>{
      if(event.target.matches("form"))sendEvent("dhc_quote_form_submit_attempt",{page_path:location.pathname});
    },true);
  }
})();