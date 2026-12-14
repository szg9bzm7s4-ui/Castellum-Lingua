/* Le fil de la saison : l'histoire devient le moteur de l'apprentissage.
   - Chaque lieu commencé (première leçon faite) débloque son épisode de l'histoire de Sam.
   - Sur la page Apprendre, une carte « Ton histoire » : le nouvel épisode à lire, ou « Précédemment… »
     et le prochain épisode verrouillé, avec le lieu qui le débloque.
   - Le lecteur d'épisode : titre, phrases avec le son, « Écouter l'épisode », traduction à la demande,
     trois questions vrai ou faux, puis le suspense : le début flouté du prochain épisode.
   - À la fin d'une leçon qui débloque un épisode, l'écran de fin le propose tout de suite.
   Les épisodes viennent de data/histoires/<niveau>.js (app/62j-histoires.js). */
(function(){
  const CS=window.CastellumStories;if(!CS||typeof pathView!=="function")return;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=t=>{try{return tr(t)}catch(e){return t}};
  const col=l=>{if(CS.col)return CS.col(l);const i=CS.COLS.indexOf(l);return i<0?0:i};
  const tg=v=>v[col(S.tgt)],sc=v=>v[col(S.src)]||v[0];
  const H=()=>{S.hist=S.hist||{};S.hist.read=S.hist.read||{};S.hist.quiz=S.hist.quiz||{};return S.hist};
  const key=(lv,id)=>S.tgt+":"+lv+":"+id;

  function season(lv){lv=lv||S.level;const d=CS.get(lv);if(!d)return null;let UN=[];try{UN=lvUnits(lv)||[]}catch(e){}
    const eps=UN.map((U,u)=>d.eps[U.id]?{u,U,lv,ep:d.eps[U.id]}:null).filter(Boolean);eps.forEach((x,k)=>x.n=k+1);
    eps.forEach(x=>{let open=false;try{for(let l=0;l<4&&!open;l++)if(S.done[nodeKey(x.u,l,lv)])open=true}catch(e){}x.open=open;x.read=!!H().read[key(lv,x.U.id)]});
    return {d,lv,eps}}
  function placeName(U){try{return T(U.n||"")}catch(e){return U.n||""}}

  /* ---------- carte « Ton histoire » sur la page Apprendre ---------- */
  let asked=false;
  function card(){if(!CS.ok())return "";const s=season();
    if(!s){if(!asked){asked=true;CS.load(S.level).then(d=>{if(d&&typeof view!=="undefined"&&view==="learn")try{render()}catch(e){}})}return ""}
    if(!s.eps.length)return "";
    const open=s.eps.filter(x=>x.open),fresh=open.find(x=>!x.read),readN=open.filter(x=>x.read).length;
    const head=`<span class="sn-eyebrow">📖 ${E(T("Ton histoire"))} · <span data-noi18n>${E(sc(s.d.saison))}</span></span>`;
    const bar=`<div class="sn-bar" aria-label="${readN} / ${s.eps.length}"><i style="width:${Math.round(readN/s.eps.length*100)}%"></i></div><small class="sn-count">${readN} / ${s.eps.length} ${E(T("épisodes lus"))}</small>`;
    if(fresh)return `<section class="sn-card new">${head}<span class="sn-badge">${E(T("Nouvel épisode !"))}</span>
      <h2><span class="sn-n">${fresh.n}.</span> <span lang="${S.tgt}" data-noi18n>${E(tg(fresh.ep.t))}</span></h2>
      <p class="sn-tease" lang="${S.tgt}" data-noi18n>« ${E(tg(fresh.ep.l[0]))} »</p>
      <div class="sn-row"><button type="button" class="sn-go" data-hs-open="${fresh.u}">${E(T("Lire l'épisode"))}</button><button type="button" class="sn-ghost" data-hs-list="1">${E(T("La saison"))}</button></div>${bar}</section>`;
    const last=[...open].reverse()[0],next=s.eps.find(x=>!x.open);
    if(!last){const first=s.eps[0];
      return `<section class="sn-card">${head}<h2>${E(T("Ton histoire commence ici"))}</h2>
      <p class="sn-p">${E(T("Fais la première leçon pour découvrir l'épisode 1 :"))} <b lang="${S.tgt}" data-noi18n>${E(tg(first.ep.t))}</b></p>${bar}</section>`}
    return `<section class="sn-card">${head}
      <p class="sn-prev"><small>${E(T("Précédemment"))}</small> <b>${last.n}.</b> <span lang="${S.tgt}" data-noi18n>${E(tg(last.ep.t))}</span></p>
      ${next?`<div class="sn-lock"><span aria-hidden="true">🔒</span><div><b>${E(T("Épisode"))} ${next.n} : <span lang="${S.tgt}" data-noi18n>${E(tg(next.ep.t))}</span></b>
        <small>${E(T("Pour le découvrir, commence le lieu :"))} <span data-noi18n>${E(placeName(next.U))}</span></small></div></div>`
        :`<p class="sn-p">🎉 ${E(T("Tu as débloqué toute la saison !"))}</p>`}
      <div class="sn-row"><button type="button" class="sn-ghost" data-hs-list="1">${E(T("Revoir la saison"))}</button></div>${bar}</section>`}
  const pv=pathView;pathView=function(){const h=pv.apply(this,arguments);
    try{if(typeof h!=="string"||(typeof view!=="undefined"&&view!=="learn"))return h;const c=card();if(!c)return h;
      const i=h.indexOf('<h2 class="vl-trail-h"');return i<0?h:h.slice(0,i)+c+h.slice(i)}catch(e){return h}};

  /* ---------- lecteur ---------- */
  let R=null;
  function root(){let r=document.getElementById("hsRoot");if(!r){r=document.createElement("div");r.id="hsRoot";document.body.appendChild(r)}document.body.style.overflow="hidden";return r}
  function close(){stopAudio();const r=document.getElementById("hsRoot");if(r)r.remove();if(!document.querySelector(".lx"))document.body.style.overflow="";R=null;try{if(typeof view!=="undefined"&&view==="learn"&&!(typeof LX!=="undefined"&&LX))render()}catch(e){}}
  function stopAudio(){try{const A=window.CastellumAudio;if(A&&A.stopSeq)A.stopSeq()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
  const top=(left)=>`<header class="hs-top">${left}<button type="button" class="hs-x" data-hs="close" aria-label="${E(T("Fermer"))}">✕</button></header>`;

  function list(){const s=season();if(!s)return;R={v:"list"};
    root().innerHTML=`<div class="hs">${top(`<span class="hs-ttl">📖 <span data-noi18n>${E(sc(s.d.saison))}</span></span>`)}
      <p class="hs-sub">${E(T("Chaque lieu que tu commences débloque un épisode."))}</p>
      <ol class="hs-list">${s.eps.map(x=>x.open?`<li><button type="button" data-hs-open="${x.u}" class="${x.read?"read":"fresh"}"><span class="hs-n">${x.n}</span><span class="hs-lt"><b lang="${S.tgt}" data-noi18n>${E(tg(x.ep.t))}</b><small data-noi18n>${E(sc(x.ep.t))}</small></span><span class="hs-st">${x.read?"✓":"✨"}</span></button></li>`
        :`<li><div class="locked"><span class="hs-n">${x.n}</span><span class="hs-lt"><b>🔒 ${E(T("Épisode verrouillé"))}</b><small>${E(T("Commence le lieu :"))} <span data-noi18n>${E(placeName(x.U))}</span></small></span></div></li>`).join("")}</ol></div>`}

  function episode(u){const s=season();if(!s)return;const x=s.eps.find(e=>e.u===u);if(!x||!x.open)return list();
    const h=H(),k=key(s.lv,x.U.id);h.read[k]=1;try{save()}catch(e){}
    R={v:"ep",u,x,ans:{},tr:!!(S.ui&&S.ui.histTr)};draw()}
  function draw(){const s=season(),x=R.x,i=s.eps.indexOf(s.eps.find(e=>e.u===x.u)),prev=s.eps[i-1],next=s.eps[i+1];
    const lines=x.ep.l.map(v=>({t:tg(v),s:sc(v)}));
    const qs=x.ep.q.map((q,j)=>{const a=R.ans[j];const ok=a!=null&&((a===1)===(q[8]===1));
      return `<li class="hs-qi${a!=null?(ok?" ok":" no"):""}"><span class="hs-qt"><b lang="${S.tgt}" data-noi18n>${E(tg(q))}</b><small data-noi18n>${E(sc(q))}</small></span>
        <span class="hs-qb">${a==null?`<button type="button" data-hs-q="${j}:1">${E(T("Vrai"))}</button><button type="button" data-hs-q="${j}:0">${E(T("Faux"))}</button>`
          :`<em>${ok?"✓ ":"✗ "}${E(T(q[8]===1?"Vrai":"Faux"))}</em>`}</span></li>`}).join("");
    const allDone=Object.keys(R.ans).length===x.ep.q.length;
    let nx="";if(next){nx=`<section class="hs-next"><small>${E(T("Prochain épisode"))}</small><h3><span>${next.n}.</span> <span lang="${S.tgt}" data-noi18n>${E(tg(next.ep.t))}</span></h3>
      <p class="${next.open?"hs-tease":"hs-blur"}" lang="${S.tgt}" data-noi18n aria-hidden="${next.open?"false":"true"}">${E(tg(next.ep.l[0]))} ${E(tg(next.ep.l[1]))}…</p>
      ${next.open?`<button type="button" class="sn-go" data-hs-open="${next.u}">${E(T("Lire la suite"))}</button>`
        :`<p class="hs-unlock">🔒 ${E(T("Pour lire la suite, commence le lieu :"))} <b data-noi18n>${E(placeName(next.U))}</b></p><button type="button" class="sn-go" data-hs-learn="${next.u}">${E(T("Continuer mon parcours"))}</button>`}</section>`}
    else nx=`<section class="hs-next end"><h3>🎉 ${E(T("Fin de la saison"))}</h3><p>${E(T("Passe au niveau suivant pour découvrir la suite de l'histoire."))}</p></section>`;
    root().innerHTML=`<div class="hs">${top(`<button type="button" class="hs-back" data-hs-list="1">← ${E(T("La saison"))}</button>`)}
      <small class="hs-eb"><span data-noi18n>${E(sc(s.d.saison))}</span> · ${E(T("épisode"))} ${x.n}</small>
      <h1 lang="${S.tgt}" data-noi18n>${E(tg(x.ep.t))}</h1>
      ${prev&&prev.open?`<p class="hs-prev"><small>${E(T("Précédemment"))}</small> <span lang="${S.tgt}" data-noi18n>${E(tg(prev.ep.t))}</span></p>`:""}
      <div class="hs-ctl"><button type="button" class="hs-play" data-hs="play">▶ ${E(T("Écouter l'épisode"))}</button><button type="button" class="hs-trb" data-hs="tr">${E(T(R.tr?"Cacher la traduction":"Voir la traduction"))}</button></div>
      <ol class="hs-text${R.tr?" tr":""}" id="hsText">${lines.map(l=>`<li><span class="hs-line"><span lang="${S.tgt}" data-noi18n>${E(l.t)}</span><button type="button" class="mini-say" data-say="${E(l.t)}" aria-label="${E(T("Écouter"))}">🔊</button></span><small data-noi18n>${E(l.s)}</small></li>`).join("")}</ol>
      <section class="hs-quiz"><h2>${E(T("As-tu bien compris ?"))}</h2><ol>${qs}</ol>${allDone?`<p class="hs-score">${x.ep.q.filter((q,j)=>(R.ans[j]===1)===(q[8]===1)).length} / ${x.ep.q.length}</p>`:""}</section>
      ${allDone?nx:`<p class="hs-wait">${E(T("Réponds aux questions pour découvrir la suite."))}</p>`}</div>`}
  function answer(j,v){if(!R||R.v!=="ep"||R.ans[j]!=null)return;R.ans[j]=v;const x=R.x,q=x.ep.q[j],ok=(v===1)===(q[8]===1);
    try{if(typeof tone==="function"&&typeof SND!=="undefined")tone(ok?SND.good:SND.bad)}catch(e){}
    if(Object.keys(R.ans).length===x.ep.q.length){const k=key(x.lv,x.U.id),h=H();if(!h.quiz[k]){h.quiz[k]=1;try{const d=day();d.xp+=5;addXP(5)}catch(e){}try{toast("+5 XP · "+T("épisode lu"))}catch(e){}}try{save()}catch(e){}}
    const y=document.getElementById("hsRoot").scrollTop;draw();document.getElementById("hsRoot").scrollTop=y}
  function playAll(){const x=R&&R.x;if(!x)return;const texts=x.ep.l.map(v=>tg(v));const A=window.CastellumAudio;
    const els=[...document.querySelectorAll("#hsText li")];const mark=()=>{const t=A&&A.text;els.forEach((el,k)=>el.classList.toggle("now",texts[k]===t))};
    if(A&&typeof A.sequence==="function"){A.sequence(texts,S.tgt,700);const iv=setInterval(()=>{if(!document.getElementById("hsText")){clearInterval(iv);return}mark()},200);setTimeout(()=>clearInterval(iv),texts.join(" ").length*220+texts.length*1600)}
    else{let i=0;const nx=()=>{if(i>=texts.length||!document.getElementById("hsText"))return;els.forEach((el,k)=>el.classList.toggle("now",k===i));try{speak(texts[i],S.tgt)}catch(e){}const d=900+texts[i].length*75;i++;setTimeout(nx,d)};nx()}}
  /* continuer le parcours : le bouton « Jouer » de la page Apprendre sait quelle leçon vient ensuite */
  function learn(){close();try{if(typeof LX!=="undefined"&&LX&&typeof closeLx==="function")closeLx()}catch(e){}
    try{if(typeof go==="function")go("learn")}catch(e){}setTimeout(()=>{const b=document.querySelector(".vl-playbig,[data-vgo]");if(b)b.click()},120)}

  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-hs-open],[data-hs-list],[data-hs],[data-hs-q],[data-hs-learn]");if(!b)return;
    e.preventDefault();e.stopPropagation();
    if(b.dataset.hsOpen!=null){const u=+b.dataset.hsOpen;CS.load(S.level).then(()=>{stopAudio();episode(u);const r=document.getElementById("hsRoot");if(r)r.scrollTop=0});return}
    if(b.dataset.hsList!=null){stopAudio();CS.load(S.level).then(list);return}
    if(b.dataset.hsLearn!=null){learn(+b.dataset.hsLearn);return}
    if(b.dataset.hsQ!=null){const [j,v]=b.dataset.hsQ.split(":").map(Number);answer(j,v);return}
    const a=b.dataset.hs;if(a==="close")close();else if(a==="play")playAll();
    else if(a==="tr"&&R){R.tr=!R.tr;S.ui=S.ui||{};S.ui.histTr=R.tr;try{save()}catch(x){}const t=document.getElementById("hsText");if(t)t.classList.toggle("tr",R.tr);b.textContent=T(R.tr?"Cacher la traduction":"Voir la traduction")}},true);
  document.addEventListener("keydown",e=>{if(R&&e.key==="Escape")close()},true);

  /* ---------- fin de leçon : « Nouvel épisode débloqué » ---------- */
  if(typeof finish==="function"){const pf=finish;finish=function(){
    let before=null;try{if(typeof LX!=="undefined"&&LX&&LX.mode==="lesson"&&CS.ok()){const s=season();if(s)before=new Set(s.eps.filter(x=>x.open).map(x=>x.u))}}catch(e){}
    const r=pf.apply(this,arguments);
    try{if(before){const s=season(),fresh=s&&s.eps.find(x=>x.open&&!before.has(x.u)&&!x.read);
      if(fresh)setTimeout(()=>{const d=document.querySelector("#lxBody .done-screen");if(!d||d.querySelector(".sn-unlock"))return;
        d.insertAdjacentHTML("beforeend",`<div class="sn-unlock"><span class="sn-badge">📖 ${E(T("Nouvel épisode débloqué !"))}</span><b lang="${S.tgt}" data-noi18n>${fresh.n}. ${E(tg(fresh.ep.t))}</b><button type="button" class="sn-go" data-hs-open="${fresh.u}">${E(T("Lire l'épisode"))}</button></div>`)},60)}}catch(e){}
    return r}}

  if(typeof I18N!=="undefined"){const K=["Ton histoire","épisodes lus","Nouvel épisode !","Lire l'épisode","La saison","Ton histoire commence ici","Fais la première leçon pour découvrir l'épisode 1 :","Précédemment","Épisode","Pour le découvrir, commence le lieu :","Tu as débloqué toute la saison !","Revoir la saison","Fermer","Chaque lieu que tu commences débloque un épisode.","Épisode verrouillé","Commence le lieu :","Prochain épisode","Lire la suite","Pour lire la suite, commence le lieu :","Continuer mon parcours","Fin de la saison","Passe au niveau suivant pour découvrir la suite de l'histoire.","épisode","Écouter l'épisode","Cacher la traduction","Voir la traduction","As-tu bien compris ?","Vrai","Faux","Réponds aux questions pour découvrir la suite.","épisode lu","Nouvel épisode débloqué !"];
    const V={it:["La tua storia","episodi letti","Nuovo episodio!","Leggi l'episodio","La stagione","La tua storia comincia qui","Fai la prima lezione per scoprire l'episodio 1:","Nelle puntate precedenti","Episodio","Per scoprirlo, comincia il luogo:","Hai sbloccato tutta la stagione!","Rivedi la stagione","Chiudi","Ogni luogo che cominci sblocca un episodio.","Episodio bloccato","Comincia il luogo:","Prossimo episodio","Leggi il seguito","Per leggere il seguito, comincia il luogo:","Continua il percorso","Fine della stagione","Passa al livello successivo per scoprire il seguito della storia.","episodio","Ascolta l'episodio","Nascondi la traduzione","Vedi la traduzione","Hai capito bene?","Vero","Falso","Rispondi alle domande per scoprire il seguito.","episodio letto","Nuovo episodio sbloccato!"],
      es:["Tu historia","episodios leídos","¡Nuevo episodio!","Leer el episodio","La temporada","Tu historia empieza aquí","Haz la primera lección para descubrir el episodio 1:","Anteriormente","Episodio","Para descubrirlo, empieza el lugar:","¡Has desbloqueado toda la temporada!","Ver la temporada","Cerrar","Cada lugar que empiezas desbloquea un episodio.","Episodio bloqueado","Empieza el lugar:","Próximo episodio","Leer la continuación","Para leer la continuación, empieza el lugar:","Seguir mi recorrido","Fin de la temporada","Pasa al siguiente nivel para descubrir cómo sigue la historia.","episodio","Escuchar el episodio","Ocultar la traducción","Ver la traducción","¿Lo has entendido bien?","Verdadero","Falso","Responde a las preguntas para descubrir la continuación.","episodio leído","¡Nuevo episodio desbloqueado!"],
      pt:["A tua história","episódios lidos","Novo episódio!","Ler o episódio","A temporada","A tua história começa aqui","Faz a primeira lição para descobrir o episódio 1:","Anteriormente","Episódio","Para o descobrir, começa o lugar:","Desbloqueaste a temporada toda!","Rever a temporada","Fechar","Cada lugar que começas desbloqueia um episódio.","Episódio bloqueado","Começa o lugar:","Próximo episódio","Ler a continuação","Para ler a continuação, começa o lugar:","Continuar o percurso","Fim da temporada","Passa ao nível seguinte para descobrir a continuação da história.","episódio","Ouvir o episódio","Esconder a tradução","Ver a tradução","Percebeste bem?","Verdadeiro","Falso","Responde às perguntas para descobrir a continuação.","episódio lido","Novo episódio desbloqueado!"],
      en:["Your story","episodes read","New episode!","Read the episode","The season","Your story starts here","Do the first lesson to discover episode 1:","Previously","Episode","To discover it, start the place:","You've unlocked the whole season!","See the season","Close","Every place you start unlocks an episode.","Locked episode","Start the place:","Next episode","Read on","To read on, start the place:","Continue my path","End of the season","Move up a level to find out what happens next.","episode","Listen to the episode","Hide translation","Show translation","Did you understand?","True","False","Answer the questions to find out what happens next.","episode read","New episode unlocked!"],
      de:["Deine Geschichte","Folgen gelesen","Neue Folge!","Folge lesen","Die Staffel","Deine Geschichte beginnt hier","Mach die erste Lektion, um Folge 1 zu entdecken:","Was bisher geschah","Folge","Um sie zu entdecken, beginne den Ort:","Du hast die ganze Staffel freigeschaltet!","Staffel ansehen","Schließen","Jeder Ort, den du beginnst, schaltet eine Folge frei.","Gesperrte Folge","Beginne den Ort:","Nächste Folge","Weiterlesen","Um weiterzulesen, beginne den Ort:","Weiter auf meinem Weg","Ende der Staffel","Geh ins nächste Niveau, um zu erfahren, wie die Geschichte weitergeht.","Folge","Folge anhören","Übersetzung ausblenden","Übersetzung zeigen","Hast du alles verstanden?","Richtig","Falsch","Beantworte die Fragen, um zu erfahren, wie es weitergeht.","Folge gelesen","Neue Folge freigeschaltet!"],
      nl:["Jouw verhaal","afleveringen gelezen","Nieuwe aflevering!","Lees de aflevering","Het seizoen","Je verhaal begint hier","Doe de eerste les om aflevering 1 te ontdekken:","Eerder","Aflevering","Om hem te ontdekken, begin aan de plek:","Je hebt het hele seizoen ontgrendeld!","Bekijk het seizoen","Sluiten","Elke plek waar je aan begint, ontgrendelt een aflevering.","Vergrendelde aflevering","Begin aan de plek:","Volgende aflevering","Lees verder","Om verder te lezen, begin aan de plek:","Verder met mijn route","Einde van het seizoen","Ga naar het volgende niveau om te ontdekken hoe het verhaal verdergaat.","aflevering","Luister naar de aflevering","Vertaling verbergen","Vertaling tonen","Heb je het goed begrepen?","Waar","Niet waar","Beantwoord de vragen om te ontdekken hoe het verdergaat.","aflevering gelezen","Nieuwe aflevering ontgrendeld!"],
      ary:["L-7kaya dyalek","7al9at t9raw","7al9a jdida!","9ra l-7al9a","S-saison","L-7kaya dyalek katbda hna","Dir d-dars l-lowel bach tktachef l-7al9a 1:","Fach w9efna","L-7al9a","Bach tktachefha, bda l-blassa:","7elliti s-saison kamla!","3awed chouf s-saison","Sedd","Kol blassa katbdaha kat7ell 7al9a.","7al9a msdouda","Bda l-blassa:","L-7al9a j-jaya","Kemmel l-9raya","Bach tkemmel, bda l-blassa:","Kemmel t-tri9 dyali","Nihayat s-saison","Douz l l-mostawa j-jay bach t3ref ach w9e3 mn b3d.","l-7al9a","Sme3 l-7al9a","Khebbi t-tarjama","Chouf t-tarjama","Fhemti mzyan?","S7i7","Ghalat","Jaweb 3la l-as2ila bach t3ref ach w9e3 mn b3d.","7al9a t9rat","7al9a jdida t7ellat!"]};
    for(const l in V){I18N[l]=I18N[l]||{};K.forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=V[l][i]})}}

  const css=document.createElement("style");css.id="castellum-saison-css";css.textContent=`
.sn-card{display:flex;flex-direction:column;gap:8px;border:2.5px solid var(--af-edge);border-radius:18px;padding:16px;background:var(--surface);box-shadow:5px 5px 0 var(--af-edge);margin:18px 0 22px;position:relative}
.sn-card.new{background:var(--gold-soft)}
.sn-eyebrow{font-weight:800;font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2)}
.sn-badge{align-self:flex-start;background:#E4472B;color:#111;border:2px solid var(--af-edge);border-radius:8px;padding:3px 8px;font-weight:800;font-size:.78rem;text-transform:uppercase;animation:snPulse 1.6s ease-in-out infinite}
@keyframes snPulse{50%{transform:scale(1.05)}}
.sn-card h2{margin:0;font-size:1.35rem!important;line-height:1.15!important}.sn-n{color:var(--ink-2)}
.sn-tease{margin:0;font-size:1.02rem;color:var(--ink);font-style:italic}
.sn-p{margin:0;color:var(--ink);line-height:1.4}.sn-prev{margin:0}.sn-prev small,.hs-prev small,.hs-next small{font-weight:800;text-transform:uppercase;letter-spacing:.06em;font-size:.72rem;color:var(--ink-2);margin-right:6px}
.sn-lock{display:flex;gap:10px;align-items:flex-start;border:2px dashed var(--af-edge);border-radius:12px;padding:10px 12px}
.sn-lock>span{font-size:1.4rem}.sn-lock div{display:flex;flex-direction:column;gap:2px}.sn-lock small{color:var(--ink-2)}
.sn-row{display:flex;gap:10px;flex-wrap:wrap}
.sn-go{min-height:50px;padding:0 20px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--gold);color:#111;font-family:var(--display);font-size:1rem;text-transform:uppercase;box-shadow:3px 3px 0 var(--af-edge);cursor:pointer}
.sn-go:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--af-edge)}
.sn-ghost{min-height:50px;padding:0 16px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--surface);color:var(--ink);font-weight:800;cursor:pointer}
.sn-bar{height:8px;border:2px solid var(--af-edge);border-radius:5px;overflow:hidden;background:var(--surface);margin-top:4px}.sn-bar i{display:block;height:100%;background:var(--good)}
.sn-count{color:var(--ink-2);font-weight:700;font-size:.8rem}
.sn-unlock{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:16px;padding:14px;border:2.5px solid var(--af-edge);border-radius:16px;background:var(--gold-soft);box-shadow:4px 4px 0 var(--af-edge);text-align:center}
.sn-unlock b{font-size:1.1rem}
#hsRoot{position:fixed;inset:0;z-index:1400;background:var(--bg);color:var(--ink);overflow:auto}
.hs{max-width:620px;margin:0 auto;box-sizing:border-box;padding:16px 16px calc(32px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:14px}
.hs-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.hs-ttl{font-family:var(--display);text-transform:uppercase;font-size:1.1rem}
.hs-x{width:44px;height:44px;border-radius:12px;border:2.5px solid var(--af-edge);background:var(--surface);color:var(--ink);font-size:1.1rem;font-weight:800;cursor:pointer;flex:none}
.hs-back{min-height:44px;padding:0 12px;border:2.5px solid var(--af-edge);border-radius:12px;background:var(--surface);color:var(--ink);font-weight:800;cursor:pointer}
.hs-sub{margin:0;color:var(--ink-2)}
.hs-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.hs-list button,.hs-list .locked{width:100%;display:flex;align-items:center;gap:12px;padding:10px 12px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--surface);color:var(--ink);text-align:left;font:inherit;cursor:pointer}
.hs-list button.fresh{background:var(--gold-soft);box-shadow:3px 3px 0 var(--af-edge)}
.hs-list .locked{opacity:.6;border-style:dashed;cursor:default}
.hs-n{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--af-edge);display:flex;align-items:center;justify-content:center;font-weight:800}
.hs-lt{flex:1;display:flex;flex-direction:column;min-width:0}.hs-lt small{color:var(--ink-2)}.hs-st{font-size:1.2rem}
.hs-eb{font-weight:800;text-transform:uppercase;letter-spacing:.06em;font-size:.74rem;color:var(--ink-2)}
.hs h1{margin:-6px 0 0;font-size:2rem!important;line-height:1.05!important}
.hs-prev{margin:0;color:var(--ink-2)}
.hs-ctl{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.hs-play{min-height:46px;padding:0 16px;border:2.5px solid var(--af-edge);border-radius:12px;background:var(--ink);color:var(--bg);font-weight:800;cursor:pointer}
.hs-trb{background:none;border:0;min-height:44px;font-weight:800;text-decoration:underline;color:var(--ink);cursor:pointer}
.hs-text{margin:0;padding:14px 14px 14px 34px;border:2.5px solid var(--af-edge);border-radius:16px;background:var(--surface);box-shadow:4px 4px 0 var(--af-edge);display:flex;flex-direction:column;gap:10px}
.hs-text li{line-height:1.4;font-size:1.08rem;border-radius:8px;transition:background .2s}.hs-text li.now{background:var(--gold-soft)}
.hs-line{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.hs-line .mini-say{flex:none;transform:scale(.85);margin-top:-4px}
.hs-text small{display:none;color:var(--ink-2);font-size:.88rem}.hs-text.tr small{display:block}
.hs-quiz h2{margin:6px 0 8px;font-size:1.15rem!important}
.hs-quiz ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.hs-qi{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 12px;border:2px solid var(--af-edge);border-radius:12px;background:var(--surface)}
.hs-qi.ok{background:var(--good-soft);color:var(--good-ink)}.hs-qi.no{background:var(--bad);color:#111}
.hs-qt{display:flex;flex-direction:column;flex:1 1 220px;min-width:0}.hs-qt small{opacity:.8}
.hs-qb{display:flex;gap:6px}.hs-qb button{min-height:42px;padding:0 14px;border:2px solid var(--af-edge);border-radius:10px;background:var(--surface);color:var(--ink);font-weight:800;cursor:pointer}
.hs-qb em{font-style:normal;font-weight:800}
.hs-score{margin:8px 0 0;font-family:var(--display);font-size:1.4rem}
.hs-wait{margin:0;color:var(--ink-2);text-align:center;font-weight:700}
.hs-next{display:flex;flex-direction:column;gap:8px;padding:16px;border:2.5px solid var(--af-edge);border-radius:16px;background:var(--gold-soft);box-shadow:5px 5px 0 var(--af-edge)}
.hs-next h3{margin:0;font-size:1.25rem}
.hs-blur{margin:0;filter:blur(4px);user-select:none;font-size:1.02rem}.hs-tease{margin:0;font-style:italic}
.hs-unlock{margin:0;font-weight:700}
@media (prefers-reduced-motion:reduce){.sn-badge{animation:none}}`;
  document.head.appendChild(css);
})();
