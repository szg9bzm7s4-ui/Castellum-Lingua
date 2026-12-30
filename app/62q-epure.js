/* Interface épurée : une information à un seul endroit, un seul bouton principal par écran.
   - Progression : la série n'est plus répétée, les quêtes du jour rejoignent les défis de la semaine,
     « Mes cours » n'apparaît qu'avec plusieurs langues, le test de positionnement n'est proposé qu'une fois ;
   - Leçons : l'indication du bas disparaît quand l'astuce du château dit déjà la même chose ;
     à l'oral, un seul bouton « Passer » et un lien discret « Je ne peux pas parler ». */
(function(){
  const css=document.createElement("style");css.id="castellum-epure";
  css.textContent=`
body:has(#lxInner>.tip) #lxFoot .jx-hint{display:none}
.lx-foot .foot-speak{display:flex;flex-direction:column;align-items:stretch;gap:4px}
.lx-foot .foot-speak .btn{width:100%}
.lx-link{background:none;border:0;box-shadow:none;color:var(--ink-2,#4A5560);text-decoration:underline;text-underline-offset:3px;font:inherit;font-weight:700;font-size:.9rem;padding:8px;cursor:pointer;align-self:center}
.vl-act.here{background:var(--gold-soft,#FCE9B0);color:var(--ink,#14324A);border:2px solid currentColor;padding:7px 12px}
.cs-progress{margin:0 0 14px!important;padding:0!important;display:flex;justify-content:flex-start}
.cs-progress .cs-more{margin:0!important}
.cs-intro{margin-bottom:6px!important}
`;
  document.head.appendChild(css);

  if(typeof profileView==="function"){const prev=profileView;profileView=function(){const h=prev.apply(this,arguments);
    try{
      const tpl=document.createElement("template");tpl.innerHTML=h;const R=tpl.content;
      /* le test de positionnement est déjà proposé sur l'accueil pendant les premières leçons */
      const lt=R.querySelector(".rt-board .rt-lt");if(lt&&(S.lessons||0)<3&&!/Niveau de départ/.test(lt.textContent))lt.remove();
      /* la série est déjà dans « Ma semaine » */
      const grid=R.querySelector(".statgrid");if(grid&&R.querySelector(".rt-board")){const f=grid.querySelector(".st .c-fire");if(f)f.closest(".st").remove()}
      /* « étapes réussies » = « activités terminées » des acquis */
      if(grid&&R.querySelector(".u2-acq"))[...grid.querySelectorAll(".st")].forEach(t=>{if(/étapes réussies/.test(t.textContent))t.remove()});
      /* on est déjà sur l'écran des progrès */
      R.querySelectorAll('.rt-week .rt-link[data-go="profile"]').forEach(b=>b.remove());
      /* quêtes du jour à côté des défis de la semaine */
      const week=R.querySelector(".rt-week");const quest=[...R.querySelectorAll("section.card")].find(s=>s.querySelector(".quest"));
      if(week&&quest)week.insertAdjacentElement("afterend",quest);
      /* « Mes cours » seulement s'il y a plusieurs langues */
      const courses=[...R.querySelectorAll("section.card")].find(s=>s.querySelector("[data-resume]"));
      if(courses&&courses.querySelectorAll("[data-resume]").length<2)courses.remove();
      /* la légende des acquis n'a de sens qu'avec des acquis */
      const acq=R.querySelector(".u2-acq");if(acq&&!acq.querySelector(".u2-can")){const lg=acq.querySelector(".u2-legend");if(lg)lg.remove()}
      const w=document.createElement("div");w.appendChild(R.cloneNode(true));return w.innerHTML;
    }catch(e){console.warn("epure",e);return h}}}
})();
