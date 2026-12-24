/* Interface plus lisible sur téléphone :
   1. les messages (« Théâtre · niveau 1 ! ») s'affichent en haut, sous la barre, sans bloquer les boutons ;
   2. le bouclier de la série est dans la pastille 🔥, plus coupé au bord de l'écran ;
   4. moins de majuscules : les titres longs et le texte dans la langue apprise gardent leur casse et leurs accents ;
   5. l'astuce du château est plus compacte, le mot de la leçon remonte ;
   6. le bouton principal des leçons est en blanc, gras et plus grand ;
   7-9. accueil : mascotte, titre et accroche empilés ; cartes de langue sans texte répété ; étapes sur une ligne ;
   10. page Apprendre plus compacte ;
   11. « Se connecter » devient une petite icône une fois qu'on a commencé à apprendre.
   (3. le nom du prochain lieu est réglé dans app/57-ville.js.) */
(function(){
  if(typeof S==="undefined")return;
  const css=document.createElement("style");css.id="castellum-interface-css";css.textContent=`
/* 1. messages en haut, laissent passer les touches */
.toast{top:calc(env(safe-area-inset-top,0px) + 76px)!important;bottom:auto!important;pointer-events:none;font-size:.9rem;padding:9px 14px;line-height:1.3;text-align:center;border:2px solid var(--af-edge,#111);box-shadow:3px 3px 0 var(--af-edge,#111)}
/* 2. bouclier dans la pastille */
.stat-chip .streak-shield{position:static!important;margin-left:3px;padding:0!important;background:none!important;box-shadow:none!important;font-size:.72rem!important;line-height:1}
/* 4. moins de majuscules */
.vl-next h2,.sn-card h2,.vl-trail-h,.q-title,.lx-foot h3,.hs h1,.hs-ttl,.w-brand h1,
h1[lang],h2[lang],h3[lang],h1 [lang],h2 [lang],h3 [lang],.btn [lang],[lang].btn{text-transform:none!important}
.vl-next h2,.sn-card h2,.w-brand h1{letter-spacing:-.01em}
.vl-trail-h{font-size:1.25rem!important}
/* 5. astuce compacte */
.lx-inner>.tip{padding:8px 12px;gap:10px;border-radius:14px}
.lx-inner>.tip .mascot{width:36px!important;height:auto}
.lx-inner>.tip p{font-size:.86rem;line-height:1.35;margin:0}
.lx-inner>.tip p b{font-size:.7rem}
/* 6. bouton principal des leçons */
.lx-foot:not(.bad) .btn{font-size:1.1rem;min-height:54px}
.lx-foot:not(.bad) .btn:not(.ghost):not(.good):not(.gold):not([disabled]){color:#fff!important}
/* 7-9. accueil */
@media (max-width:600px){
  .w-brand{flex-direction:column;text-align:center;gap:10px}
  .w-brand .w-m{width:112px!important}
  .w-brand h1{font-size:1.75rem!important;line-height:1.08}
  .w-brand p{margin:6px 0 4px}
  .w-login{justify-content:center}
  .st-steps{flex-wrap:nowrap;gap:6px}
  .st-steps li{white-space:nowrap;font-size:.8rem}
  .st-steps li:not(.on) span{display:none}
  .pop-grid{grid-template-columns:repeat(2,1fr)!important}
}
.pop .cov2{display:none!important}
.pop b{display:block;margin-top:4px}
/* 10. page Apprendre plus compacte */
@media (max-width:600px){
  .vl-head h1{font-size:2.4rem!important}
  .vl-next{padding:14px!important;gap:8px!important}
  .vl-next h2{font-size:1.65rem!important;line-height:1.05!important}
  .vl-next .vl-scene{margin:0;font-weight:700;font-size:.9rem}
  .vl-next .vl-playbig{min-height:52px}
  .sn-card{padding:12px 14px!important;gap:6px!important;margin:14px 0 18px!important}
  .sn-card h2{font-size:1.2rem!important}
  .sn-card .sn-tease{font-size:.95rem;margin:0}
  .sn-card:not(.new) .sn-p,.sn-card:not(.new) .sn-bar{display:none}
  .sn-go,.sn-ghost{min-height:44px!important}
}
/* 12. messages : centrés sans transformation (l'animation d'apparition annulait le centrage) */
.toast{left:16px!important;right:16px!important;margin-inline:auto;width:fit-content;transform:none!important}
/* 13. boutons rouges : texte blanc partout (spécificité nulle : les fonds jaunes ou verts gardent leur texte foncé) */
:where(.btn:not(.ghost):not(.good):not(.gold):not([disabled])){color:#fff!important}
/* 14. questions : le texte s'équilibre sur les lignes */
.q-title{text-wrap:balance}
/* 15. mots à toucher : pointillé gris discret au lieu d'un rouge qui ressemble à une faute */
.wtap{border-bottom:2px dotted color-mix(in srgb,var(--ink,#111) 28%,transparent)!important}
/* 16. grammaire : les six niveaux sur une ligne */
.seg.lvchips{flex-wrap:nowrap!important;gap:6px!important}
.seg.lvchips button{flex:1 1 0;min-width:0;padding:8px 0!important;text-align:center}
/* 17. connexion Apple pas encore prête : on ne montre pas de bouton grisé */
[data-cloud="apple"][disabled]{display:none!important}
/* 11. compte : petite icône */
.topbar .acc-chip.guest.ic{padding:5px 8px!important;display:inline-flex;align-items:center;justify-content:center}
.topbar .acc-chip.guest.ic svg{width:20px;height:20px}
`;
  document.body.appendChild(css);
  const engaged=()=>{try{return Object.keys(S.done||{}).length>=3||(S.xp||0)>=30}catch(e){return false}};
  const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  function fix(){
    const b=document.querySelector(".topbar .acc-chip.guest");
    if(b&&!b.classList.contains("ic")&&engaged()){const lab=b.textContent.trim()||"Se connecter";b.classList.add("ic");b.setAttribute("aria-label",lab);b.title=lab;b.innerHTML=ICON}
  }
  let pend=false;new MutationObserver(()=>{if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;try{fix()}catch(e){}})}).observe(document.body,{childList:true,subtree:true});
  try{fix()}catch(e){}
})();
