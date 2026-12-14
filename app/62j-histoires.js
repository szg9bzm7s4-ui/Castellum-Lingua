/* Histoires suivies, avec des personnages récurrents.
   Avant, une « mini-histoire » alignait 4 phrases tirées au hasard. Maintenant, chaque lieu a son épisode
   (data/histoires/<niveau>.js, 8 langues) : la saison A1 suit Sam dans sa nouvelle ville, avec Léa, Nora,
   Max, Inès… On lit l'épisode (avec le son, la traduction à la demande), puis on répond à des questions
   vrai ou faux. Dans une leçon : l'épisode du lieu ; dans Pratiquer : les épisodes des lieux commencés.
   Niveau sans histoires écrites : les leçons prennent un dialogue tiré des scènes, jamais de phrases au hasard. */
(function(){
  if(typeof storySteps!=="function"||typeof stepHTML!=="function")return;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=t=>{try{return tr(t)}catch(e){return t}};
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const COLS=["fr","it","es","pt","en","de","nl","ary"];
  /* empreinte de chaque fichier d'histoires, tenue à jour par scripts/version.py */
  var HV={"A1":"5c4e5d4f","A2":"a6c61ad9","B1":"2dce0566","B2":"6c6b4022","C1":"136f6324","C2":"7fd52e50","GRC":"669bf1e2","LA":"4192ad7a"};const AVAIL=Object.keys(HV);
  const ST={},loading={};
  window.__castellumStories=function(lv,d){ST[lv]=d};
  /* latin et grec ancien : un seul fichier par langue (data/histoires/la.js, grc.js), tous niveaux ; texte cible en position 9 */
  const ANC=["la","grc"];const anc=()=>{try{return ANC.includes(S.tgt)}catch(e){return false}};
  const K=lv=>anc()?S.tgt+"-"+lv:lv;
  window.__castellumStoriesAnc=function(tg,lvs){for(const lv in lvs)ST[tg+"-"+lv]=lvs[lv]};
  function load(lv){if(anc()){const tg=S.tgt,k=tg+"-"+lv,h=HV[tg.toUpperCase()];if(!h)return Promise.resolve(null);if(ST[k]||loading[tg])return (loading[tg]||Promise.resolve()).then(()=>ST[k]||null);
      loading[tg]=new Promise(res=>{const s=document.createElement("script");s.src="data/histoires/"+tg+".js?v="+h;s.onload=()=>res();s.onerror=()=>{delete loading[tg];res()};document.head.appendChild(s)});return loading[tg].then(()=>ST[k]||null)}
    if(!AVAIL.includes(lv))return Promise.resolve(null);if(ST[lv])return Promise.resolve(ST[lv]);if(loading[lv])return loading[lv];
    loading[lv]=new Promise(res=>{const s=document.createElement("script");s.src="data/histoires/"+lv.toLowerCase()+".js?v="+HV[lv];s.onload=()=>res(ST[lv]||null);s.onerror=()=>{delete loading[lv];res(null)};document.head.appendChild(s)});return loading[lv]}
  const ok=()=>COLS.includes(S.tgt)||anc();
  /* accès pour le fil de la saison (app/62l-saison.js) */
  window.CastellumStories={load,get:lv=>ST[K(lv)],ok:()=>ok(),COLS,col:l=>col(l)};
  const col=l=>{if(ANC.includes(l))return 9;const i=COLS.indexOf(l);return i<0?0:i};
  const warm=()=>{if(ok())load(S.level)};
  if("requestIdleCallback" in window)requestIdleCallback(warm,{timeout:4000});else setTimeout(warm,1500);

  let CTX_U=null,IN_LESSON=false,MODE_ST=false;
  function epOf(lv,u){const d=ST[K(lv)];if(!d)return null;const UN=lvUnits(lv)||[],U=UN[u];return U&&d.eps[U.id]?{d,ep:d.eps[U.id],n:UN.slice(0,u+1).filter(x=>d.eps[x.id]).length}:null}
  function steps(x,qs){const ti=col(S.tgt),si=col(S.src);const pick=v=>v[ti],src=v=>v[si]||v[0];
    const lines=x.ep.l.map(v=>({t:pick(v),s:src(v)}));
    return qs.map(q=>{const isTrue=q[8]===1;const V=T("Vrai"),F=T("Faux");
      return {k:"tf",hist:1,saison:src(x.d.saison),title:src(x.ep.t),ttl:pick(x.ep.t),n:x.n,lines,q:{t:pick(q),s:src(q)},
        it:{t:pick(q),s:src(q)},opts:[V,F],ans:isTrue?V:F}})}
  function started(lv){const UN=lvUnits(lv)||[];const out=[];UN.forEach((U,u)=>{try{if(S.done[nodeKey(u,0)])out.push(u)}catch(e){}});return out}

  const oldStory=storySteps;
  storySteps=function(items,n){
    try{if(ok()){
      if(CTX_U!=null&&ST[K(S.level)]){const x=epOf(S.level,CTX_U);if(x)return steps(x,n>=x.ep.q.length?x.ep.q:shuf(x.ep.q).slice(0,n))}
      if(CTX_U==null){const lv=ST[K(S.level)]?S.level:(ST[K("A1")]?"A1":null);
        if(lv){let us=lv===S.level?started(lv):[];if(!us.length)us=[0,1,2];const out=[];
          for(const u of shuf(us)){if(out.length>=n)break;const x=epOf(lv,u);if(!x)continue;out.push(...steps(x,x.ep.q).slice(0,n-out.length))}
          if(out.length)return out}}}}catch(e){console.warn("histoires",e)}
    /* pas d'épisode écrit : jamais de phrases au hasard dans une leçon, un dialogue tiré des scènes à la place */
    if(IN_LESSON||CTX_U!=null){try{return typeof dialogueSteps==="function"?dialogueSteps(items,n):[]}catch(e){return []}}
    return MODE_ST||!ok()?oldStory.apply(this,arguments):[]};

  if(typeof buildLesson==="function"){const pb=buildLesson;buildLesson=function(u){const a=CTX_U,b=IN_LESSON;CTX_U=u;IN_LESSON=true;try{return pb.apply(this,arguments)}finally{CTX_U=a;IN_LESSON=b}}}
  if(typeof startSpecial==="function"){const ps=startSpecial;startSpecial=async function(u){if(ok())await load(S.level);const a=CTX_U;CTX_U=u;try{return await ps.apply(this,arguments)}finally{CTX_U=a}}}
  if(typeof startMode==="function"){const pm=startMode;startMode=async function(mode){
    if((mode==="story"||mode==="review")&&ok()){await load(S.level);if(mode==="story"&&!ST[K(S.level)])await load("A1")}
    MODE_ST=mode==="story";try{return await pm.apply(this,arguments)}finally{MODE_ST=false}}}

  const ps=stepHTML;
  stepHTML=function(st){if(!st||!st.hist)return ps.apply(this,arguments);
    const showTr=!!(S.ui&&S.ui.histTr);
    const say=t=>`<button type="button" class="mini-say" data-say="${E(t)}" aria-label="${E(T("Écouter"))}">🔊</button>`;
    return `<div class="hs-box${showTr?" tr":""}"><div class="hs-head"><small data-noi18n>📖 ${E(st.saison)} · ${E(T("épisode"))} ${st.n}</small>
        <h2 lang="${S.tgt}" data-noi18n>${E(st.ttl)}</h2></div>
      <ol class="hs-lines">${st.lines.map(l=>`<li><span class="hs-t"><span lang="${S.tgt}" data-noi18n>${E(l.t)}</span>${say(l.t)}</span><small class="hs-tr" data-noi18n>${E(l.s)}</small></li>`).join("")}</ol>
      <button type="button" class="hs-trbtn" data-hist-tr="1">${E(T(showTr?"Cacher la traduction":"Voir la traduction"))}</button></div>
      <div class="hs-q"><span class="hs-qlab">${E(T("Vrai ou faux ?"))}</span><b lang="${S.tgt}" data-noi18n>${E(st.q.t)}</b><small data-noi18n>${E(st.q.s)}</small></div>
      <div class="opts hs-opts">${st.opts.map((x,i)=>`<button class="opt" data-opt="${i}"><kbd>${i+1}</kbd><span>${E(x)}</span></button>`).join("")}</div>`};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-hist-tr]");if(!b)return;e.preventDefault();e.stopPropagation();
    S.ui=S.ui||{};S.ui.histTr=!S.ui.histTr;try{save()}catch(x){}const box=b.closest(".hs-box");if(box)box.classList.toggle("tr",!!S.ui.histTr);b.textContent=T(S.ui.histTr?"Cacher la traduction":"Voir la traduction")},true);

  if(typeof MODES!=="undefined"){const m=MODES.find(x=>x.id==="story");if(m){m.n="Histoires";m.d="Les aventures de Sam et de ses amis : lis l'épisode, puis vrai ou faux."}}
  if(typeof I18N!=="undefined"){const K=["épisode","Voir la traduction","Cacher la traduction","Vrai ou faux ?","Vrai","Faux","Histoires","Les aventures de Sam et de ses amis : lis l'épisode, puis vrai ou faux.","Lis l'épisode (touche 🔊 pour l'écouter), puis dis si la phrase est vraie ou fausse dans l'histoire.","c'est bien ce que raconte l'épisode.","ce n'est pas ce que raconte l'épisode. Relis-le, la réponse y est."];
    const V={it:["episodio","Vedi la traduzione","Nascondi la traduzione","Vero o falso?","Vero","Falso","Storie","Le avventure di Sam e dei suoi amici: leggi l'episodio, poi vero o falso.","Leggi l'episodio (tocca 🔊 per ascoltarlo), poi di' se la frase è vera o falsa nella storia.","è proprio quello che racconta l'episodio.","non è quello che racconta l'episodio. Rileggilo, la risposta c'è."],
      es:["episodio","Ver la traducción","Ocultar la traducción","¿Verdadero o falso?","Verdadero","Falso","Historias","Las aventuras de Sam y sus amigos: lee el episodio y luego verdadero o falso.","Lee el episodio (toca 🔊 para escucharlo) y di si la frase es verdadera o falsa en la historia.","es justo lo que cuenta el episodio.","no es lo que cuenta el episodio. Reléelo, ahí está la respuesta."],
      pt:["episódio","Ver a tradução","Esconder a tradução","Verdadeiro ou falso?","Verdadeiro","Falso","Histórias","As aventuras do Sam e dos amigos: lê o episódio e depois verdadeiro ou falso.","Lê o episódio (toca em 🔊 para o ouvir) e diz se a frase é verdadeira ou falsa na história.","é mesmo o que o episódio conta.","não é o que o episódio conta. Relê-o, a resposta está lá."],
      en:["episode","Show translation","Hide translation","True or false?","True","False","Stories","The adventures of Sam and his friends: read the episode, then true or false.","Read the episode (tap 🔊 to listen), then say whether the sentence is true or false in the story.","that's exactly what the episode says.","that's not what the episode says. Read it again, the answer is there."],
      de:["Folge","Übersetzung zeigen","Übersetzung ausblenden","Richtig oder falsch?","Richtig","Falsch","Geschichten","Die Abenteuer von Sam und seinen Freunden: Lies die Folge, dann richtig oder falsch.","Lies die Folge (tippe auf 🔊 zum Anhören) und sag dann, ob der Satz in der Geschichte stimmt.","genau das erzählt die Folge.","das erzählt die Folge nicht. Lies sie noch einmal, die Antwort steht drin."],
      nl:["aflevering","Vertaling tonen","Vertaling verbergen","Waar of niet waar?","Waar","Niet waar","Verhalen","De avonturen van Sam en zijn vrienden: lees de aflevering, dan waar of niet waar.","Lees de aflevering (tik op 🔊 om te luisteren) en zeg of de zin waar of niet waar is in het verhaal.","dat is precies wat de aflevering vertelt.","dat is niet wat de aflevering vertelt. Lees het nog eens, het antwoord staat erin."],
      ary:["l-7al9a","Chouf t-tarjama","Khebbi t-tarjama","S7i7 wella ghalat?","S7i7","Ghalat","L-7kayat","L-moghamarat dyal Sam w s7abou: 9ra l-7al9a, mn b3d s7i7 wella ghalat.","9ra l-7al9a (brek 3la 🔊 bach tsme3ha), mn b3d gol wach l-jomla s7i7a wella ghalat f l-7kaya.","hadchi howa lli katgoul l-7al9a.","machi hadchi lli katgoul l-7al9a. 3awed 9raha, l-jawab fiha."]};
    for(const l in V){I18N[l]=I18N[l]||{};K.forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=V[l][i]})}}
  const css=document.createElement("style");css.id="castellum-histoires-css";css.textContent=`
.hs-box{border:2.5px solid var(--af-edge);border-radius:18px;background:var(--surface);box-shadow:4px 4px 0 var(--af-edge);padding:14px 14px 10px;margin-bottom:14px}
.hs-head small{font-weight:800;font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2)}
.hs-head h2{margin:4px 0 8px;font-size:1.3rem!important;line-height:1.1!important;color:var(--ink)}
.hs-lines{margin:0;padding:0 0 0 22px;display:flex;flex-direction:column;gap:6px}
.hs-lines li{line-height:1.35;color:var(--ink)}.hs-lines li::marker{color:var(--ink-2);font-weight:800}
.hs-t{display:flex;align-items:flex-start;gap:6px;justify-content:space-between;font-size:1.02rem}
.hs-t .mini-say{flex:none;transform:scale(.85);margin-top:-4px}
.hs-tr{display:none;color:var(--ink-2);font-size:.85rem}.hs-box.tr .hs-tr{display:block}
.hs-trbtn{margin-top:8px;background:none;border:0;padding:6px 0;min-height:36px;font-weight:800;text-decoration:underline;color:var(--ink);cursor:pointer}
.hs-q{display:flex;flex-direction:column;gap:3px;margin-bottom:10px;padding:12px 14px;border:2.5px dashed var(--af-edge);border-radius:14px;background:var(--gold-soft)}
.hs-qlab{font-weight:800;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2)}
.hs-q b{font-size:1.1rem;color:var(--ink)}.hs-q small{color:var(--ink-2)}
.hs-opts{grid-template-columns:1fr 1fr!important}`;
  document.head.appendChild(css);
})();
