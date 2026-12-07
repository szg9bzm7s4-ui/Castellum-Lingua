/* Mode hors ligne : enregistre le service hors ligne (sw.js) et prévient quand la connexion tombe.
   Les leçons, histoires et sons déjà ouverts restent disponibles sans réseau ; seuls le compte,
   la conversation avec l'IA et les voix en ligne en ont besoin. */
(function(){
  const T=t=>{try{return tr(t)}catch(e){return t}};
  if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
    const go=()=>navigator.serviceWorker.register("sw.js").catch(e=>console.warn("hors ligne",e));
    if(document.readyState==="complete")go();else addEventListener("load",go,{once:true});
  }
  function pill(){let p=document.getElementById("offPill");
    if(navigator.onLine){if(p)p.remove();return}
    if(p)return;p=document.createElement("div");p.id="offPill";p.setAttribute("role","status");
    p.innerHTML=`<b>${T("Hors ligne")}</b><span>${T("Tes leçons déjà ouvertes restent disponibles.")}</span>`;document.body.appendChild(p);setTimeout(()=>{if(p.isConnected)p.classList.add("short")},6000)}
  addEventListener("online",pill);addEventListener("offline",pill);
  if(document.body)pill();else addEventListener("DOMContentLoaded",pill,{once:true});
  if(typeof I18N!=="undefined"){const U={it:["Offline","Le lezioni già aperte restano disponibili."],es:["Sin conexión","Tus lecciones ya abiertas siguen disponibles."],pt:["Offline","As lições que já abriste continuam disponíveis."],en:["Offline","Lessons you've already opened are still available."],de:["Offline","Bereits geöffnete Lektionen bleiben verfügbar."],nl:["Offline","Lessen die je al hebt geopend, blijven beschikbaar."],ary:["Bla internet","D-drous lli deja 7elliti b9aw mwjoudin."]};
    for(const l in U){I18N[l]=I18N[l]||{};["Hors ligne","Tes leçons déjà ouvertes restent disponibles."].forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=U[l][i]})}}
  const css=document.createElement("style");css.id="castellum-hors-ligne-css";css.textContent=`
#offPill{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));z-index:1300;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:8px;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:6px 12px;border:2.5px solid var(--af-edge,#111);border-radius:12px;background:var(--gold,#F5C542);color:#111;box-shadow:3px 3px 0 var(--af-edge,#111);font-size:.85rem;text-align:center}
#offPill b{font-family:var(--display);font-weight:400;text-transform:uppercase;white-space:nowrap}
#offPill.short span{display:none}`;
  document.head.appendChild(css);
})();
