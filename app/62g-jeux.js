/* Deux mini-jeux de plus dans Pratiquer, sur le vocabulaire choisi (par défaut ce qu'on a appris) :
   - Mémory : 12 cartes retournées, retrouver les 6 paires mot ↔ traduction (le mot est lu à voix haute).
   - Mot mystère : 5 mots à deviner lettre par lettre, avec la traduction en indice
     (et la phrase autour quand le mot vient d'une phrase) ; 6 erreurs permises par mot.
   Chaque partie terminée rapporte de l'XP, rend un cœur, et chaque mot compte comme une révision. */
(function(){
  if(typeof MODES==="undefined"||typeof startMode!=="function")return;
  const T=t=>{try{return tr(t)}catch(e){return t}};
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const say=t=>{try{speak(t,S.tgt)}catch(e){}};
  const rev=(it,ok)=>{try{if(typeof srsUpdate==="function")srsUpdate(it,ok)}catch(e){}};
  const ICM='<span style="font-size:27px">🃏</span>',ICW='<span style="font-size:27px">🔎</span>';
  if(!MODES.some(m=>m.id==="memory"))MODES.push({id:"memory",n:"Mémory",d:"Retourne les cartes et retrouve les paires mot ↔ traduction.",c:"#0F8A5F",i:ICM,tag:"Nouveau"});
  if(!MODES.some(m=>m.id==="mystery"))MODES.push({id:"mystery",n:"Mot mystère",d:"Devine le mot lettre par lettre, avec la traduction en indice.",c:"#7A3FC2",i:ICW,tag:"Nouveau"});

  let G=null;
  function root(){let r=document.getElementById("mgRoot");if(!r){r=document.createElement("div");r.id="mgRoot";document.body.appendChild(r)}document.body.style.overflow="hidden";return r}
  function close(){if(G&&G.tm)clearTimeout(G.tm);const r=document.getElementById("mgRoot");if(r)r.remove();document.body.style.overflow="";G=null;try{render()}catch(e){}}
  const top=(mid)=>`<header class="mg-top"><button type="button" class="mg-x" data-mg="quit" aria-label="${E(T("Quitter"))}">✕</button><div class="mg-mid">${mid}</div></header>`;
  function finish(xp){try{const d=day();d.xp+=xp;addXP(xp);if(S.hearts<5)S.hearts++;save()}catch(e){}}
  async function items(){let P=[];try{P=await playItems()}catch(e){}
    const seen=new Set();return (P||[]).filter(it=>it&&it.t&&it.s&&!seen.has(it.t)&&!seen.has("s:"+it.s)&&seen.add(it.t)&&seen.add("s:"+it.s))}

  /* ---------- Mémory ---------- */
  async function memory(){const P=await items();
    const short=P.filter(it=>it.t.length<=28&&it.s.length<=28);const src=short.length>=6?short:P;
    if(src.length<4){try{toast(T("Il faut au moins 4 mots pour jouer"))}catch(e){}return}
    const pairs=shuf(src).slice(0,6);
    const cards=shuf(pairs.flatMap((it,i)=>[{i,side:"t",txt:it.t},{i,side:"s",txt:it.s}]));
    G={g:"memory",pairs,cards,open:[],found:new Set(),moves:0,miss:new Map(),t0:Date.now(),lock:false};drawMemory()}
  function drawMemory(){const r=root();
    r.innerHTML=`<div class="mg">${top(`<b>${E(T("Mémory"))}</b><span>${G.found.size} / ${G.pairs.length} ${E(T("paires"))} · ${G.moves} ${E(T("coups"))}</span>`)}
      <div class="mm-grid">${G.cards.map((c,k)=>{const up=G.open.includes(k)||G.found.has(c.i);
        return `<button type="button" class="mm-card${up?" up":""}${G.found.has(c.i)?" done":""} ${c.side}" data-mm="${k}" ${G.found.has(c.i)?"disabled":""} aria-label="${up?E(c.txt):E(T("Carte cachée"))}">
          <span class="mm-back" aria-hidden="true">🏰</span><span class="mm-face" ${c.side==="t"?`lang="${S.tgt}"`:""} data-noi18n>${E(c.txt)}</span></button>`}).join("")}</div>
      <p class="mg-hint">${E(T("Les cartes vertes sont dans la langue apprise, les blanches en français."))}</p></div>`}
  function flip(k){if(!G||G.lock)return;const c=G.cards[k];if(!c||G.found.has(c.i)||G.open.includes(k))return;
    G.open.push(k);if(c.side==="t")say(c.txt);
    if(G.open.length<2){drawMemory();return}
    G.moves++;const [a,b]=G.open.map(x=>G.cards[x]);
    if(a.i===b.i){G.found.add(a.i);G.open=[];rev(G.pairs[a.i],!G.miss.get(a.i));drawMemory();
      if(G.found.size===G.pairs.length)G.tm=setTimeout(endMemory,700);return}
    G.miss.set(a.i,(G.miss.get(a.i)||0)+1);G.miss.set(b.i,(G.miss.get(b.i)||0)+1);
    drawMemory();G.lock=true;document.querySelectorAll("#mgRoot .mm-card.up:not(.done)").forEach(x=>x.classList.add("wrong"));
    G.tm=setTimeout(()=>{if(!G)return;G.open=[];G.lock=false;drawMemory()},1100)}
  function endMemory(){const secs=Math.round((Date.now()-G.t0)/1000),perfect=G.moves<=G.pairs.length+2;
    const xp=10+(perfect?5:0);finish(xp);try{confetti()}catch(e){}
    const k="memory:"+S.tgt;S.best=S.best||{};const best=!S.best[k]||G.moves<S.best[k];if(best){S.best[k]=G.moves;try{save()}catch(e){}}
    root().innerHTML=`<div class="mg">${top("")}<div class="mg-end"><span class="mg-ic" aria-hidden="true">🃏</span><h2>${E(T("Toutes les paires !"))}</h2>
      <p class="mg-big">${G.moves} ${E(T("coups"))} · ${secs} s</p><p class="mg-xp">+${xp} XP</p>${best?`<p class="mg-note">🏆 ${E(T("Nouveau record !"))}</p>`:""}
      <ul class="mg-list">${G.pairs.map(it=>`<li><button type="button" class="mini-say" data-say="${E(it.t)}" aria-label="${E(T("Écouter"))}">🔊</button><b lang="${S.tgt}" data-noi18n>${E(it.t)}</b><span data-noi18n>${E(it.s)}</span></li>`).join("")}</ul>
      <div class="mg-row"><button type="button" class="mg-go" data-mg="again">${E(T("Rejouer"))}</button><button type="button" class="mg-ghost" data-mg="quit">${E(T("Terminer"))}</button></div></div></div>`}

  /* ---------- Mot mystère ---------- */
  const LET=/[\p{L}\p{M}0-9]/u;
  const UP=s=>[...String(s)].map(ch=>ch==="ß"?"ß":ch.toLocaleUpperCase(S.tgt==="de"?"de":undefined)).join("");
  const norm=s=>s.toLocaleLowerCase(S.tgt==="de"?"de":undefined);
  function mysteryRounds(P){
    const single=P.filter(it=>/^[\p{L}\p{M}0-9'’-]{3,12}$/u.test(it.t.trim().replace(/[.!?¿¡,]$/,"")));
    const out=shuf(single).slice(0,5).map(it=>({it,w:it.t.trim().replace(/[.!?¿¡,]+$/,"").replace(/^[¿¡]/,""),ctx:""}));
    if(out.length<5){for(const it of shuf(P)){if(out.length>=5)break;if(out.some(o=>o.it===it))continue;
      const ws=it.t.split(/\s+/).map(w=>w.replace(/^[¿¡«"(]+|[.,!?;:»")]+$/g,"")).filter(w=>/^[\p{L}\p{M}'’-]{4,12}$/u.test(w));if(!ws.length)continue;
      const w=ws.sort((a,b)=>b.length-a.length)[0];out.push({it,w,ctx:it.t})}}
    return out}
  async function mystery(){const P=await items();const R=mysteryRounds(P);
    if(R.length<3){try{toast(T("Il faut au moins 4 mots pour jouer"))}catch(e){}return}
    const alpha=new Set();P.forEach(it=>[...norm(it.t)].forEach(ch=>{if(LET.test(ch))alpha.add(ch)}));
    G={g:"mystery",R,alpha:[...alpha],r:0,won:0,errAll:0};newWord()}
  function newWord(){const R=G.R[G.r],w=norm(R.w),need=[...new Set([...w].filter(ch=>LET.test(ch)))];
    const decoys=shuf(G.alpha.filter(ch=>!need.includes(ch)&&(S.tgt==="ary"||!/[0-9]/.test(ch)))).slice(0,Math.max(4,14-need.length));
    G.cur={R,w,need,keys:[...need,...decoys].sort((a,b)=>a.localeCompare(b)),got:new Set(),bad:new Set(),done:false};drawWord()}
  function drawWord(){const c=G.cur,R=c.R,left=6-c.bad.size;
    const slots=[...R.w].map(ch=>{const l=norm(ch);if(!LET.test(ch))return `<span class="mw-sep">${E(ch)}</span>`;
      const show=c.got.has(l)||c.done;return `<span class="mw-slot${show?" on":""}${c.done&&!c.got.has(l)?" miss":""}">${show?E(UP(ch)):""}</span>`}).join("");
    let ctx="";if(R.ctx){const i=R.ctx.indexOf(R.w);ctx=i<0?"":`<p class="mw-ctx" lang="${S.tgt}" data-noi18n>${E(R.ctx.slice(0,i))}<u>${"_".repeat(Math.min(R.w.length,8))}</u>${E(R.ctx.slice(i+R.w.length))}</p>`}
    root().innerHTML=`<div class="mg">${top(`<b>${E(T("Mot mystère"))}</b><span>${E(T("Mot"))} ${G.r+1} / ${G.R.length}</span>`)}
      <section class="mw-clue"><small>${E(T("Indice"))}</small><b data-noi18n>${E(R.it.s)}</b>${ctx}</section>
      <div class="mw-word" lang="${S.tgt}" data-noi18n aria-live="polite">${slots}</div>
      <div class="mw-life" aria-label="${left} ${E(T("essais restants"))}">${[0,1,2,3,4,5].map(i=>`<span class="${i<left?"on":""}"></span>`).join("")}<small>${left} ${E(T("essais restants"))}</small></div>
      ${c.done?`<div class="mw-res ${c.win?"ok":"no"}"><b>${E(T(c.win?"Trouvé !":"Raté…"))}</b><span lang="${S.tgt}" data-noi18n>${E(R.it.t)}</span><button type="button" class="mini-say" data-say="${E(R.it.t)}" aria-label="${E(T("Écouter"))}">🔊</button></div>
        <button type="button" class="mg-go wide" data-mg="next">${E(T(G.r+1<G.R.length?"Mot suivant":"Voir le résultat"))}</button>`
      :`<div class="mw-keys">${c.keys.map(k=>`<button type="button" class="mw-key${c.got.has(k)?" ok":c.bad.has(k)?" no":""}" data-mw="${E(k)}" ${c.got.has(k)||c.bad.has(k)?"disabled":""} data-noi18n>${E(UP(k))}</button>`).join("")}</div>`}</div>`}
  function guess(k){const c=G&&G.cur;if(!c||c.done||c.got.has(k)||c.bad.has(k))return;
    if(c.need.includes(k))c.got.add(k);else{c.bad.add(k);G.errAll++}
    const win=c.need.every(x=>c.got.has(x));
    if(win||c.bad.size>=6){c.done=true;c.win=win;if(win)G.won++;rev(c.R.it,win);say(c.R.it.t)}
    drawWord()}
  function endMystery(){const xp=5+G.won*2+(G.won===G.R.length?5:0);finish(xp);if(G.won>=Math.ceil(G.R.length/2))try{confetti()}catch(e){}
    root().innerHTML=`<div class="mg">${top("")}<div class="mg-end"><span class="mg-ic" aria-hidden="true">🔎</span><h2>${G.won} / ${G.R.length} ${E(T("mots trouvés"))}</h2>
      <p class="mg-xp">+${xp} XP</p>
      <ul class="mg-list">${G.R.map(R=>`<li><button type="button" class="mini-say" data-say="${E(R.it.t)}" aria-label="${E(T("Écouter"))}">🔊</button><b lang="${S.tgt}" data-noi18n>${E(R.it.t)}</b><span data-noi18n>${E(R.it.s)}</span></li>`).join("")}</ul>
      <div class="mg-row"><button type="button" class="mg-go" data-mg="again">${E(T("Rejouer"))}</button><button type="button" class="mg-ghost" data-mg="quit">${E(T("Terminer"))}</button></div></div></div>`}

  /* ---------- branchement ---------- */
  const prevStart=startMode;startMode=async function(mode){
    if(mode!=="memory"&&mode!=="mystery")return prevStart.apply(this,arguments);
    if(G)return;try{if(mode==="memory")await memory();else await mystery()}catch(e){console.warn("jeux",e);close()}};
  document.addEventListener("click",e=>{if(!G)return;const b=e.target.closest&&e.target.closest("#mgRoot [data-mg],#mgRoot [data-mm],#mgRoot [data-mw]");if(!b)return;
    e.preventDefault();e.stopPropagation();
    if(b.dataset.mm!=null)return flip(+b.dataset.mm);
    if(b.dataset.mw!=null)return guess(b.dataset.mw);
    const a=b.dataset.mg,g=G.g;
    if(a==="quit")close();else if(a==="again"){close();startMode(g)}
    else if(a==="next"){G.r++;if(G.r>=G.R.length)endMystery();else newWord()}},true);
  document.addEventListener("keydown",e=>{if(!G)return;if(e.key==="Escape"){close();return}
    if(G.g==="mystery"&&G.cur&&!G.cur.done&&e.key&&e.key.length===1&&!e.ctrlKey&&!e.metaKey){const k=norm(e.key);if(G.cur.keys.includes(k)){e.preventDefault();guess(k)}}
    else if(G.g==="mystery"&&G.cur&&G.cur.done&&e.key==="Enter"){const n=document.querySelector('#mgRoot [data-mg="next"]');if(n){e.preventDefault();n.click()}}},true);

  if(typeof I18N!=="undefined"){const K=["Mémory","Retourne les cartes et retrouve les paires mot ↔ traduction.","Mot mystère","Devine le mot lettre par lettre, avec la traduction en indice.","Quitter","paires","coups","Carte cachée","Les cartes vertes sont dans la langue apprise, les blanches en français.","Toutes les paires !","Nouveau record !","Rejouer","Terminer","Mot","Indice","essais restants","Trouvé !","Raté…","Mot suivant","Voir le résultat","mots trouvés","Il faut au moins 4 mots pour jouer"];
    const V={it:["Memory","Gira le carte e ritrova le coppie parola ↔ traduzione.","Parola misteriosa","Indovina la parola lettera per lettera, con la traduzione come indizio.","Esci","coppie","mosse","Carta coperta","Le carte verdi sono nella lingua che impari, quelle bianche in francese.","Tutte le coppie!","Nuovo record!","Rigioca","Fine","Parola","Indizio","tentativi rimasti","Trovata!","Mancata…","Parola successiva","Vedi il risultato","parole trovate","Servono almeno 4 parole per giocare"],
      es:["Memoria","Gira las cartas y encuentra las parejas palabra ↔ traducción.","Palabra misteriosa","Adivina la palabra letra a letra, con la traducción como pista.","Salir","parejas","jugadas","Carta oculta","Las cartas verdes están en el idioma que aprendes, las blancas en francés.","¡Todas las parejas!","¡Nuevo récord!","Jugar otra vez","Terminar","Palabra","Pista","intentos restantes","¡Encontrada!","Fallada…","Siguiente palabra","Ver el resultado","palabras encontradas","Hacen falta al menos 4 palabras para jugar"],
      pt:["Jogo da memória","Vira as cartas e encontra os pares palavra ↔ tradução.","Palavra mistério","Adivinha a palavra letra a letra, com a tradução como pista.","Sair","pares","jogadas","Carta escondida","As cartas verdes estão na língua que aprendes, as brancas em francês.","Todos os pares!","Novo recorde!","Jogar outra vez","Terminar","Palavra","Pista","tentativas restantes","Encontrada!","Falhada…","Palavra seguinte","Ver o resultado","palavras encontradas","São precisas pelo menos 4 palavras para jogar"],
      en:["Memory","Flip the cards and find the word ↔ translation pairs.","Mystery word","Guess the word letter by letter, with the translation as a clue.","Quit","pairs","moves","Hidden card","Green cards are in the language you're learning, white ones in French.","All pairs found!","New record!","Play again","Finish","Word","Clue","tries left","Found it!","Missed…","Next word","See the result","words found","You need at least 4 words to play"],
      de:["Memory","Dreh die Karten um und finde die Paare Wort ↔ Übersetzung.","Geheimwort","Errate das Wort Buchstabe für Buchstabe, mit der Übersetzung als Hinweis.","Beenden","Paare","Züge","Verdeckte Karte","Grüne Karten sind in der Lernsprache, weiße auf Französisch.","Alle Paare!","Neuer Rekord!","Nochmal spielen","Fertig","Wort","Hinweis","Versuche übrig","Gefunden!","Verpasst…","Nächstes Wort","Ergebnis ansehen","Wörter gefunden","Du brauchst mindestens 4 Wörter zum Spielen"],
      nl:["Memory","Draai de kaarten om en vind de paren woord ↔ vertaling.","Geheim woord","Raad het woord letter voor letter, met de vertaling als hint.","Stoppen","paren","zetten","Verborgen kaart","Groene kaarten zijn in de taal die je leert, witte in het Frans.","Alle paren!","Nieuw record!","Opnieuw spelen","Klaar","Woord","Hint","pogingen over","Gevonden!","Gemist…","Volgend woord","Bekijk het resultaat","woorden gevonden","Je hebt minstens 4 woorden nodig om te spelen"],
      ary:["Memory","9leb l-kartat w l9a l-azwaj kelma ↔ tarjama.","Kelma mkhebbya","Kheman l-kelma 7erf b 7erf, b t-tarjama bach t3awnek.","Khrej","azwaj","l3ebat","Karta mkhebbya","L-kartat l-khodrin b l-lougha li kat3ellem, l-byed b l-fransawiya.","Ga3 l-azwaj!","Ra9m 9iyasi jdid!","3awed l3eb","Salina","Kelma","Mosa3ada","d l-mo7awalat ba9yin","L9itiha!","Ma l9itihach…","Kelma jaya","Chouf n-natija","klimat l9itihom","Khassek 4 klimat 3la l-a9al bach tl3eb"]};
    for(const l in V){I18N[l]=I18N[l]||{};K.forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=V[l][i]})}}

  const css=document.createElement("style");css.id="castellum-jeux-css";css.textContent=`
#mgRoot{position:fixed;inset:0;z-index:1200;background:var(--bg);color:var(--ink);overflow:auto}
.mg{max-width:560px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:16px 16px calc(24px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:16px}
.mg-top{display:flex;align-items:center;gap:12px}
.mg-x{flex:none;width:44px;height:44px;border-radius:12px;border:2.5px solid var(--af-edge);background:var(--surface);color:var(--ink);font-size:1.1rem;font-weight:800;cursor:pointer}
.mg-mid{flex:1;display:flex;flex-direction:column;min-width:0}.mg-mid b{font-family:var(--display);font-weight:400;text-transform:uppercase;font-size:1.15rem}.mg-mid span{font-size:.85rem;font-weight:700;color:var(--ink-2)}
.mg-hint{margin:0;text-align:center;color:var(--ink-2);font-size:.85rem}
.mg-go{min-height:54px;padding:0 26px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--gold);color:#111;font-family:var(--display);font-size:1.1rem;text-transform:uppercase;box-shadow:4px 4px 0 var(--af-edge);cursor:pointer}
.mg-go:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--af-edge)}.mg-go.wide{width:100%}
.mg-ghost{min-height:54px;padding:0 18px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--surface);color:var(--ink);font-weight:800;cursor:pointer}
.mg-end{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px}
.mg-end h2{margin:0;font-size:1.9rem!important}.mg-ic{font-size:4rem;line-height:1}
.mg-big{margin:0;font-weight:800;font-size:1.1rem}.mg-xp{margin:0;font-family:var(--display);font-size:1.8rem}.mg-note{margin:0;color:var(--ink-2)}
.mg-list{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;width:100%;max-width:420px}
.mg-list li{display:flex;align-items:center;gap:10px;border:2px solid var(--af-edge);border-radius:10px;padding:6px 10px;background:var(--surface);text-align:left}
.mg-list li b{flex:1;min-width:0}.mg-list li span{color:var(--ink-2);text-align:right}
.mg-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}
.mm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
@media (min-width:520px){.mm-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.mm-card{position:relative;min-height:92px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--ink);color:var(--bg);cursor:pointer;padding:8px;box-shadow:3px 3px 0 var(--af-edge);display:flex;align-items:center;justify-content:center;text-align:center;font:inherit;transition:transform .15s}
.mm-card .mm-face{display:none;font-weight:800;font-size:.98rem;line-height:1.2;overflow-wrap:anywhere}.mm-card .mm-back{font-size:1.8rem}
.mm-card.up .mm-face{display:block}.mm-card.up .mm-back{display:none}
.mm-card.up{background:var(--surface);color:var(--ink);transform:rotateY(0)}.mm-card.up.t{background:var(--good-soft);color:var(--good-ink)}
.mm-card.done{opacity:.55;box-shadow:none;cursor:default}
.mm-card.wrong{background:var(--bad)!important;color:#111!important;animation:mmShake .4s}
@keyframes mmShake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.mw-clue{display:flex;flex-direction:column;gap:4px;border:2.5px solid var(--af-edge);border-radius:16px;padding:14px;background:var(--gold-soft);box-shadow:4px 4px 0 var(--af-edge)}
.mw-clue small{font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.72rem;color:var(--ink-2)}.mw-clue b{font-size:1.2rem;color:var(--ink)}
.mw-ctx{margin:4px 0 0;color:var(--ink);font-size:1rem}.mw-ctx u{text-decoration:none;letter-spacing:.1em;font-weight:800}
.mw-word{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:8px 0}
.mw-slot{width:34px;height:46px;border-bottom:4px solid var(--af-edge);display:flex;align-items:flex-end;justify-content:center;font-family:var(--display);font-size:1.7rem;line-height:1.3}
.mw-slot.miss{color:var(--bad)}.mw-sep{font-size:1.6rem;align-self:flex-end}
.mw-life{display:flex;align-items:center;gap:5px;justify-content:center}.mw-life span{width:18px;height:18px;border-radius:50%;border:2.5px solid var(--af-edge)}.mw-life span.on{background:var(--gold)}
.mw-life small{margin-left:8px;font-weight:700;color:var(--ink-2)}
.mw-keys{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
@media (min-width:520px){.mw-keys{grid-template-columns:repeat(8,minmax(0,1fr))}}
.mw-key{min-height:52px;border:2.5px solid var(--af-edge);border-radius:12px;background:var(--surface);color:var(--ink);font-family:var(--display);font-size:1.25rem;cursor:pointer;box-shadow:2px 2px 0 var(--af-edge)}
.mw-key.ok{background:var(--good-soft);color:var(--good-ink);box-shadow:none}.mw-key.no{background:transparent;color:var(--ink-2);opacity:.45;box-shadow:none;text-decoration:line-through}
.mw-res{display:flex;align-items:center;gap:10px;border:2.5px solid var(--af-edge);border-radius:14px;padding:12px 14px;background:var(--surface)}
.mw-res b{font-family:var(--display);font-weight:400;text-transform:uppercase}.mw-res span{flex:1;font-weight:700}
.mw-res.ok{background:var(--good-soft);color:var(--good-ink)}.mw-res.no{background:var(--bad);color:#111}
@media (prefers-reduced-motion:reduce){.mm-card,.mm-card.wrong{transition:none;animation:none}}`;
  document.head.appendChild(css);
})();
