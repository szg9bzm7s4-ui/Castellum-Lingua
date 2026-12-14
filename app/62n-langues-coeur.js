/* Les 10 langues principales : les 8 langues vivantes du cours (fr, it, es, pt, en, de, nl, ary)
   plus le latin et le grec ancien, qui ont leur propre parcours écrit à la main.
   - Accueil : ces langues passent en premier, dans cet ordre.
   - Grille « Choisir une langue » : une section « Les langues principales » en tête.
   - Le latin et le grec ancien ne portent plus le badge « à faire vérifier » des langues rares. */
(function(){
  const CORE=["it","es","en","de","pt","nl","fr","ary","la","grc"];
  window.CastellumCore=CORE;
  try{if(typeof POPULAR!=="undefined"&&Array.isArray(POPULAR)){const rest=POPULAR.filter(c=>!CORE.includes(c));POPULAR.splice(0,POPULAR.length,...CORE,...rest)}}catch(e){}
  // l'accueil a pu être affiché avant ce module : on le redessine avec le nouvel ordre
  try{if(document.querySelector("#welcomeRoot .pop-grid")&&typeof welcomeStep==="function")welcomeStep("start")}catch(e){}
  try{if(typeof REVIEW!=="undefined"){REVIEW.delete("la");REVIEW.delete("grc")}}catch(e){}
  try{if(typeof langGrid==="function"){const prev=langGrid;
    langGrid=function(id){const html=prev.apply(this,arguments);
      try{if((langFilter||"").trim())return html;
        const T=s=>typeof tr==="function"?tr(s):s;
        const ls=CORE.filter(c=>c!==S.src&&typeof L!=="undefined"&&L[c]);
        const btn=c=>{const cv=coverage(c);return `<button class="lang" data-lang="${c}" aria-pressed="${S.tgt===c}">${flag(c,"lg")}<span>${esc(L[c].n)}<small>${cv.items} ${T("mots et phrases")}</small>${covBadge(c)}</span></button>`};
        const sec=`<h3 style="margin:14px 0 8px">${T("Les langues principales")}</h3><div class="langs">${ls.map(btn).join("")}</div>`;
        return html.replace('<div class="lang-grid-inner">','<div class="lang-grid-inner">'+sec)}catch(e){return html}}}}catch(e){}
})();
