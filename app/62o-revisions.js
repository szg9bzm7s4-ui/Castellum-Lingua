/* Révisions du jour, bien visibles : la révision espacée (S.srs, intervalles de 10 min à 35 jours) existait,
   mais son panneau n'apparaissait que dans la colonne de droite, cachée sur téléphone. On ajoute une carte sur la page
   Apprendre, pour toutes les langues : nombre de mots à revoir aujourd'hui, nombre en mémoire, bouton « Réviser ».
   Pour le grec ancien, la phrase d'accueil de la ville parle aussi de lecture (comme pour le latin). */
(function(){
  if(typeof pathView!=="function"||typeof dueItems!=="function"||typeof srsList!=="function")return;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=s=>{try{return tr(s)}catch(e){return s}};
  const prev=pathView;
  pathView=function(){let html=prev.apply(this,arguments);
    try{
      if(S.tgt==="grc"){const a=T("Tu arrives à {V}. Chaque lieu de la ville est une situation à vivre.").replace("{V}",T(CITY.grc||"Athènes"));
        html=html.split(E(a)).join(E(T("Tu arrives à Athènes. Chaque lieu de la ville est une étape pour apprendre à lire les Grecs.")))}
      const all=srsList().length;if(all<5)return html;
      const due=dueItems().length;
      const card=`<section class="rv-card${due?"":" done"}"><span class="rv-ic" aria-hidden="true">${due?"🧠":"✅"}</span>
        <div class="rv-tx"><b>${E(T("Révisions du jour"))}</b><small>${due?E(T("{n} à revoir aujourd'hui").replace("{n}",due)):E(T("Tout est révisé pour aujourd'hui"))} · ${E(T("{m} en mémoire").replace("{m}",all))}</small></div>
        ${due?`<button class="rv-go" data-act="review">${E(T("Réviser"))}</button>`:""}</section>`;
      const k=html.indexOf('<h2 class="vl-trail-h"');
      if(k>=0)html=html.slice(0,k)+card+html.slice(k)}catch(e){}
    return html};
  const css=document.createElement("style");css.id="castellum-revisions-css";css.textContent=`
.rv-card{display:flex;align-items:center;gap:12px;margin:0 0 16px;padding:12px 14px;border:2.5px solid var(--af-edge);border-radius:18px;background:var(--surface);box-shadow:4px 4px 0 var(--af-edge)}
.rv-card.done{box-shadow:none;opacity:.85}
.rv-ic{font-size:1.6rem;flex:none}
.rv-tx{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
.rv-tx b{font-size:1rem;color:var(--ink)}.rv-tx small{color:var(--ink-2);font-size:.85rem}
.rv-go{flex:none;min-height:44px;padding:0 16px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--gold);color:#111;font-weight:800;box-shadow:3px 3px 0 var(--af-edge);cursor:pointer}`;
  document.head.appendChild(css);
  // la page a pu être dessinée avant ce module : on la redessine une fois
  try{if(document.querySelector(".vl")&&!document.querySelector(".rv-card")&&typeof render==="function")render()}catch(e){}
  try{if(typeof I18N!=="undefined"){const K=["Révisions du jour","{n} à revoir aujourd'hui","Tout est révisé pour aujourd'hui","{m} en mémoire","Réviser","Tu arrives à Athènes. Chaque lieu de la ville est une étape pour apprendre à lire les Grecs."];
    const V={en:["Today's review","{n} to review today","All reviewed for today","{m} in memory","Review","You arrive in Athens. Each place in the city is a step towards reading the Greeks."],
      it:["Ripasso del giorno","{n} da ripassare oggi","Tutto ripassato per oggi","{m} in memoria","Ripassa","Arrivi ad Atene. Ogni luogo della città è una tappa per imparare a leggere i Greci."],
      es:["Repaso del día","{n} para repasar hoy","Todo repasado por hoy","{m} en memoria","Repasar","Llegas a Atenas. Cada lugar de la ciudad es una etapa para aprender a leer a los griegos."],
      pt:["Revisão do dia","{n} para rever hoje","Tudo revisto por hoje","{m} na memória","Rever","Chegas a Atenas. Cada lugar da cidade é uma etapa para aprender a ler os Gregos."],
      de:["Heutige Wiederholung","{n} heute zu wiederholen","Für heute alles wiederholt","{m} im Gedächtnis","Wiederholen","Du kommst in Athen an. Jeder Ort der Stadt ist ein Schritt, um die Griechen lesen zu lernen."],
      nl:["Herhaling van vandaag","{n} om vandaag te herhalen","Alles herhaald voor vandaag","{m} in het geheugen","Herhalen","Je komt aan in Athene. Elke plek in de stad is een stap om de Grieken te leren lezen."],
      ary:["Mouraja3at lyoum","{n} khasshom mouraja3a lyoum","Kolchi trajje3 lyoum","{m} f d-dakira","Raje3","Wselti l Athina. Kol blasa f l-mdina mar7ala bach tt3allem t9ra l-grig."]};
    for(const l in V){I18N[l]=I18N[l]||{};K.forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=V[l][i]})}}}catch(e){}
})();
