/* Dialogues qui ont du sens.
   Avant, un « dialogue » assemblait deux phrases tirées au hasard (« Où habites-tu ? » → « Merci »).
   Maintenant, chaque dialogue vient des vraies scènes écrites pour chaque lieu (data/scenes/<niveau>.js,
   8 langues) : on voit le décor et les répliques qui précèdent, et on choisit ce que l'on répond,
   parmi des répliques d'autres scènes. Dans une leçon, c'est la scène du lieu ; dans Pratiquer,
   on joue des scènes entières, réplique après réplique, sur les lieux déjà commencés.
   Sans scène (latin, niveau pas encore chargé), on n'invente plus de faux dialogue dans les leçons. */
(function(){
  if(typeof dialogueSteps!=="function"||typeof stepHTML!=="function")return;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=t=>{try{return tr(t)}catch(e){return t}};
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const LANGS=["fr","it","es","pt","en","de","nl","ary"];
  const SC={},loading={};
  const prevReg=window.__castellumScenes;
  window.__castellumScenes=function(lv,d){SC[lv]=d;if(typeof prevReg==="function")try{prevReg(lv,d)}catch(e){}};
  function load(lv){lv=lv||S.level;if(SC[lv])return Promise.resolve(SC[lv]);if(loading[lv])return loading[lv];
    loading[lv]=new Promise(res=>{const s=document.createElement("script");s.src="data/scenes/"+String(lv).toLowerCase()+".js";s.onload=()=>res(SC[lv]||null);s.onerror=()=>{delete loading[lv];res(null)};document.head.appendChild(s)});return loading[lv]}
  const ok=()=>LANGS.includes(S.tgt)&&S.tgt!=="la";
  const inSrc=o=>o?(o[S.src]||o.fr||o.en||""):"";
  /* chargement discret du niveau en cours, pour que les leçons aient leur scène */
  const warm=()=>{if(ok())load(S.level)};
  if("requestIdleCallback" in window)requestIdleCallback(warm,{timeout:4000});else setTimeout(warm,1500);

  let CTX_U=null,LX_LESSON=false;
  function sceneFor(u){const d=SC[S.level];if(!d||!ok())return null;const U=lvUnits()[u];if(!U)return null;
    const sc=d.scenes[U.id];if(!sc||!sc.lines||!sc.lines.length||!sc.lines[0][S.tgt])return null;return sc}
  function others(sc){const d=SC[S.level];const out=[];for(const k in d.scenes){const x=d.scenes[k];if(x===sc)continue;
    x.lines.forEach(l=>{if(l.r==="toi"&&l[S.tgt])out.push(l[S.tgt])})}return out}
  function stepAt(sc,j){const d=SC[S.level],L=sc.lines,line=L[j],ans=line[S.tgt];
    const W=t=>new Set(String(t||"").toLowerCase().split(/[^\p{L}\p{M}0-9]+/u).filter(w=>w.length>=5));
    const near0=new Set([...W(ans),...(j>0?W(L[j-1][S.tgt]):[])]);
    /* pas de réplique piège qui pourrait aussi convenir : on écarte celles qui reprennent les mots de la scène */
    const pool=[...new Set(others(sc))].filter(x=>x!==ans&&!L.some(l=>l[S.tgt]===x)&&![...W(x)].some(w=>near0.has(w)));
    const near=pool.map(x=>({x,d:Math.abs(x.length-ans.length)+Math.random()*12})).sort((a,b)=>a.d-b.d).slice(0,10).map(o=>o.x);
    const opts=shuf([ans,...shuf(near).slice(0,3)]);
    const ctx=L.slice(Math.max(0,j-2),j).map(l=>({who:inSrc(d.roles[l.r]),r:l.r,t:l[S.tgt],s:inSrc(l)}));
    const prev=L[j-1];
    return {k:"dialogue",scn:1,set:inSrc(sc.set),ctx,me:inSrc(d.roles.toi)||T("Toi"),
      a:prev?{t:prev[S.tgt],s:inSrc(prev)}:{t:"",s:""},it:{t:ans,s:inSrc(line)},opts,ans}}
  const mine=sc=>sc.lines.map((l,j)=>l.r==="toi"&&l[S.tgt]?j:-1).filter(j=>j>=0);
  function fromScene(sc,n){const js=mine(sc);const pick=n>=js.length?js:shuf(js.filter(j=>j>0)).slice(0,n).sort((a,b)=>a-b);return pick.map(j=>stepAt(sc,j))}
  function startedUnits(){const UN=lvUnits();const out=[];UN.forEach((U,u)=>{try{if(S.done[nodeKey(u,0)])out.push(u)}catch(e){}});return out}

  const oldDialogue=dialogueSteps;
  dialogueSteps=function(items,n){
    try{if(ok()&&SC[S.level]){
      if(CTX_U!=null){const sc=sceneFor(CTX_U);if(sc){const r=fromScene(sc,n);if(r.length)return r}}
      /* sans lieu précis (révision, Pratiquer) : des scènes entières des lieux déjà commencés */
      let us=startedUnits();if(!us.length)us=[0,1,2];
      const out=[];for(const u of shuf(us)){if(out.length>=n)break;const sc=sceneFor(u);if(!sc)continue;
        for(const j of mine(sc)){if(out.length>=n)break;out.push(stepAt(sc,j))}}
      if(out.length)return out}}catch(e){console.warn("dialogues",e)}
    if(LX_LESSON)return [];
    if(CTX_U!=null)return typeof storySteps==="function"?storySteps(items,Math.min(n,3)):[];
    return MODE_DLG?oldDialogue.apply(this,arguments):[]};
  let MODE_DLG=false;

  if(typeof buildLesson==="function"){const pb=buildLesson;buildLesson=function(u){CTX_U=u;LX_LESSON=true;try{return pb.apply(this,arguments)}finally{CTX_U=null;LX_LESSON=false}}}
  if(typeof specialSteps==="function"&&typeof startSpecial==="function"){const ps=startSpecial;startSpecial=async function(u){if(ok())await load(S.level);CTX_U=u;try{return await ps.apply(this,arguments)}finally{CTX_U=null}}}
  if(typeof startMode==="function"){const pm=startMode;startMode=async function(mode){if((mode==="dialogue"||mode==="review")&&ok())await load(S.level);MODE_DLG=mode==="dialogue";try{return await pm.apply(this,arguments)}finally{MODE_DLG=false}}}
  /* latin : pas de scènes écrites, donc pas de mode Dialogues */
  if(typeof playView==="function"){const pv=playView;playView=function(){const h=pv.apply(this,arguments);return typeof h==="string"&&!ok()?h.replace(/<button class="mode" data-mode="dialogue"[\s\S]*?<\/button>/,""):h}}

  const ps=stepHTML;
  stepHTML=function(st){if(!st||st.k!=="dialogue"||!st.scn)return ps.apply(this,arguments);
    const say=t=>`<button type="button" class="mini-say" data-say="${E(t)}" aria-label="${E(T("Écouter"))}">🔊</button>`;
    const opts=`<div class="opts">${st.opts.map((x,i)=>`<button class="opt" data-opt="${i}" lang="${S.tgt}"><kbd>${i+1}</kbd><span data-noi18n>${E(x)}</span></button>`).join("")}</div>`;
    return `<div class="q-title">${E(T("Que réponds-tu ?"))}</div>
      ${st.set?`<p class="dg-set" data-noi18n>📍 ${E(st.set)}</p>`:""}
      <div class="dg-chat">${st.ctx.map(c=>`<div class="dg-row${c.r==="toi"?" me":""}"><div class="dg-b"><span class="dg-who" data-noi18n>${E(c.r==="toi"?st.me:c.who)}</span><span class="dg-t"><b lang="${S.tgt}" data-noi18n>${E(c.t)}</b>${say(c.t)}</span><small data-noi18n>${E(c.s)}</small></div></div>`).join("")}
        <div class="dg-row me"><div class="dg-b ask"><span class="dg-who" data-noi18n>${E(st.me)}</span><span class="blank" id="blank">…</span></div></div></div>${opts}`};

  if(typeof I18N!=="undefined"){const U={it:["Che cosa rispondi?","Tu"],es:["¿Qué respondes?","Tú"],pt:["O que respondes?","Tu"],en:["What do you reply?","You"],de:["Was antwortest du?","Du"],nl:["Wat antwoord je?","Jij"],ary:["Ach ghadi tjaweb?","Nta"]};
    for(const l in U){I18N[l]=I18N[l]||{};["Que réponds-tu ?","Toi"].forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=U[l][i]})}}
  const css=document.createElement("style");css.id="castellum-dialogues-css";css.textContent=`
.dg-set{margin:0 0 12px;padding:10px 12px;border:2px dashed var(--af-edge);border-radius:12px;color:var(--ink-2);font-size:.92rem;line-height:1.4}
.dg-chat{display:flex;flex-direction:column;gap:10px;margin-bottom:16px}
.dg-row{display:flex}.dg-row.me{justify-content:flex-end}
.dg-b{max-width:86%;display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:2.5px solid var(--af-edge);border-radius:16px 16px 16px 4px;background:var(--surface);box-shadow:3px 3px 0 var(--af-edge)}
.dg-row.me .dg-b{border-radius:16px 16px 4px 16px;background:var(--good-soft);color:var(--good-ink)}
.dg-who{font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2)}
.dg-row.me .dg-who{color:inherit;opacity:.8}
.dg-t{display:flex;align-items:center;gap:8px}.dg-t b{font-size:1.05rem;line-height:1.3}.dg-t .mini-say{flex:none}
.dg-b small{color:var(--ink-2);font-size:.85rem}.dg-row.me .dg-b small{color:inherit;opacity:.8}
.dg-b.ask{background:var(--gold-soft);color:var(--ink);border-style:dashed;min-width:120px}
.dg-b.ask .blank{font-weight:800;font-size:1.05rem}`;
  document.head.appendChild(css);
})();
