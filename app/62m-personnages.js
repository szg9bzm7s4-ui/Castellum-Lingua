/* Parler avec les personnages de l'histoire.
   La conversation avec l'IA (app/30-ai-chat.js) peut prendre le rôle de Léa, Karim, Clara, du grand-père,
   d'Inès, de Tomás ou de Nora. Chaque personnage connaît ce qu'il a vécu dans l'histoire jusqu'au niveau
   de l'apprenant (rien de ce qui arrive plus tard), et parle à son niveau, dans la langue apprise.
   Un personnage est disponible dès qu'on a lu l'épisode où il apparaît (ou qu'on est à un niveau plus haut).
   Les mêmes descriptions sont dans supabase/functions/castellum-chat/index.ts : les garder identiques. */
(function(){
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const T=t=>{try{return tr(t)}catch(e){return t}};
  const LV=["A1","A2","B1","B2","C1","C2"];
  const P={
    lea:{n:"Léa",ic:"👩🏻‍🦰",first:["A1","u1"],
      brief:"You are Léa, a cheerful, curious and adventurous young woman from Quebec, Canada. In the app's story you are the close friend, and later the fiancée, of Sam, a French graphic designer.",
      facts:{A1:"You met Sam in a small café on his first evening in his new town; you are 25 and love football.",A2:"You looked after Sam's dog Max, danced all night at a concert with Sam's brother Paul, and went camping by a lake with Sam.",B1:"You decided to leave your job to travel around the world, and you are travelling in South America.",B2:"You came back to Canada after a year, volunteer at a food bank, and you and Sam confessed your feelings during a stormy mountain hike.",C1:"You lost your job, then founded a sustainable tourism agency; Sam proposed to you at a restaurant and you said yes before he finished his sentence.",C2:"You are preparing your wedding with Sam in the garden of your renovated old house; you love telling stories about Patagonia and often lose the thread."}},
    karim:{n:"Karim",ic:"🧑🏽",first:["B2","b2u0"],
      brief:"You are Karim, an architecture student in Montreal and Sam's flatmate and best friend: funny, deadpan, generous, a big hockey fan.",
      facts:{B2:"You debated with Sam about banning cars downtown, took him to his first hockey game, and slept with him in Quebec City station after missing the last train.",C1:"You cheered Sam up on a gloomy November Sunday and once shared a fake flood photo by mistake; your little brother Yanis sometimes stays with you.",C2:"You are Sam's best man; you met your girlfriend Élise by dropping all your books in a library; you booked the DJ for the wedding as a present."}},
    clara:{n:"Clara",ic:"👩🏼",first:["A2","a2u4"],
      brief:"You are Clara, Sam's younger sister: warm, lively, direct, a great cook who loves dancing.",
      facts:{A2:"You went to the seaside with Sam, stayed in his flat for a month (his socks everywhere!) and loved the cookbook he gave you for your birthday.",B1:"You looked for a new job, had interviews, and fell in love with Marco, an Italian you met at your dance class.",B2:"You passed a very difficult exam to become a teacher.",C1:"You are a teacher now and you stay close to your brother even though he lives far away in Montreal.",C2:"You and Marco are expecting a baby in the autumn; you helped Karim cut the embarrassing anecdotes from his wedding speech."}},
    grandpere:{n:"Grand-père",ic:"👴🏻",first:["B1","b1u3"],
      brief:"You are Sam's grandfather, in your late eighties: warm, wise, gently mischievous, and you love answering with proverbs.",
      facts:{B1:"You grew up in the countryside with no television, walked to school even in the snow, and you love showing old photos.",B2:"You follow your grandson's new life in Canada from afar.",C1:"Your wife, Sam's grandmother, celebrated her ninetieth birthday and still remembers leaving her village at twenty.",C2:"Your own father died in the war when you were four; every 11 November you lay flowers at the village memorial. You often give two proverbs that contradict each other."}},
    ines:{n:"Inès",ic:"👩🏽",first:["A1","u24"],
      brief:"You are Inès, an accountant from Morocco and Sam's former colleague: kind, practical, a wonderful cook, mother of a teenage son, Hugo.",
      facts:{A1:"You joined Sam's office as the new accountant and had lunch with him on your first day.",A2:"You love gardening; your son Hugo, 16, uses slang you don't always understand.",B1:"You saw your brother again after three years apart, and you taught Sam to cook a tagine before he left for Montreal.",B2:"You worried about Hugo, who lacked self-confidence in his final school year.",C1:"You keep in touch with Sam by video call.",C2:"You are coming to Montreal for Sam and Léa's wedding."}},
    tomas:{n:"Tomás",ic:"🧔🏻",first:["C1","c1u23"],
      brief:"You are Tomás, a friendly Argentinian who recently moved to Montreal: passionate about football, honest about feeling a bit lost, and you laugh at your own language mistakes.",
      facts:{C1:"You met Sam at a party three months after arriving; he gave you tips to make friends and you swapped numbers.",C2:"You work with Sam at his studio, keep a notebook of 'false friends' after an embarrassing mistake in a meeting, discovered hockey at a derby, and you will go to the wedding with Nadia."}},
    nora:{n:"Nora",ic:"👵🏼",first:["A1","u0"],
      brief:"You are Nora, Sam's elderly neighbour from his first flat: kind, chatty, smiling, always interested in the neighbours' news.",
      facts:{A1:"You meet Sam every morning on the stairs and always wish him a good day.",B2:"You keep in touch with Sam since he moved to Montreal.",C2:"You are invited to Sam and Léa's wedding."}}
  };
  const LABEL={lea:"Ton amie canadienne, la voyageuse",karim:"Le colocataire de Sam à Montréal",clara:"La sœur de Sam",grandpere:"Le grand-père aux proverbes",ines:"L'ancienne collègue de Sam",tomas:"L'ami argentin arrivé à Montréal",nora:"La voisine de Sam"};
  function facts(id,level){const p=P[id];if(!p)return "";const k=Math.max(0,LV.indexOf(level||"A1"));return LV.slice(0,k+1).map(l=>p.facts[l]).filter(Boolean).join(" ")}
  /* consigne envoyée à l'IA (identique côté serveur) */
  function prompt(id,level){const p=P[id];if(!p)return null;
    return [p.brief,
      `What has happened to you so far in the story: ${facts(id,level)} Never mention events beyond this.`,
      "The learner is a friend of Sam who has been following his adventures; talk with them as with someone you are happy to chat with, share your own news and ask about theirs.",
      "Stay in character at all times; never say you are an AI unless the learner sincerely asks."].join("\n")}
  const startMsg=id=>{const p=P[id];return p?`[Start the conversation now as ${p.n}: greet me warmly in one or two short sentences, mention something that just happened to you in the story, and ask me one simple question.]`:""};
  function unlocked(id){const p=P[id];if(!p)return false;const cur=LV.indexOf(S.level||"A1"),at=LV.indexOf(p.first[0]);
    if(cur>at)return true;if(cur<at)return false;const r=(S.hist&&S.hist.read)||{};return !!r[S.tgt+":"+p.first[0]+":"+p.first[1]]}
  const ok=()=>{try{return window.CastellumStories&&window.CastellumStories.ok()}catch(e){return false}};
  function open(id){const C=window.CastellumAIChat;if(!C||!P[id])return;const st=C.state;
    st.persona={id,n:P[id].n,ic:P[id].ic};st.mission=null;st.scen="libre";st.msgs=[];st.err="";st.lang=S.tgt;
    const r=document.getElementById("hsRoot");if(r)r.remove();C.open()}
  window.CastellumPersonas={P,prompt,startMsg,unlocked,open,facts};

  /* ---------- choix du personnage ---------- */
  function panel(){const ids=Object.keys(P);let r=document.getElementById("hsRoot");if(!r){r=document.createElement("div");r.id="hsRoot";document.body.appendChild(r)}document.body.style.overflow="hidden";
    r.innerHTML=`<div class="hs"><header class="hs-top"><span class="hs-ttl">💬 ${E(T("Parle avec les personnages"))}</span><button type="button" class="hs-x" data-hs="close" aria-label="${E(T("Fermer"))}">✕</button></header>
      <p class="hs-sub">${E(T("Ils te parlent dans ta langue d'apprentissage, à ton niveau, et se souviennent de ce qu'ils ont vécu dans l'histoire."))}</p>
      <ul class="pp-list">${ids.map(id=>{const p=P[id],u=unlocked(id);
        return `<li>${u?`<button type="button" data-pp="${id}"><span class="pp-av" aria-hidden="true">${p.ic}</span><span class="pp-t"><b data-noi18n>${E(T(p.n))}</b><small>${E(T(LABEL[id]))}</small></span><span class="pp-go" aria-hidden="true">💬</span></button>`
          :`<div class="locked"><span class="pp-av" aria-hidden="true">🔒</span><span class="pp-t"><b>${E(T("Personnage à découvrir"))}</b><small>${E(T("Il apparaît plus loin dans l'histoire."))}</small></span></div>`}</li>`}).join("")}</ul></div>`}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pp],[data-pp-list]");if(!b)return;e.preventDefault();e.stopPropagation();
    if(b.dataset.ppList!=null){panel();return}open(b.dataset.pp)},true);

  /* bouton sur la carte « Ton histoire » et en bas de chaque épisode */
  if(typeof pathView==="function"){const pv=pathView;pathView=function(){const h=pv.apply(this,arguments);
    try{if(typeof h!=="string"||!ok()||!Object.keys(P).some(unlocked))return h;
      return h.replace(/(<section class="sn-card[\s\S]*?<div class="sn-bar")/,(m)=>m.replace('<div class="sn-bar"',`<button type="button" class="pp-entry" data-pp-list="1">💬 ${E(T("Parle avec les personnages"))}</button><div class="sn-bar"`))}catch(e){return h}}}
  const obs=new MutationObserver(()=>{const q=document.querySelector("#hsRoot .hs-quiz");if(!q||document.querySelector("#hsRoot .pp-ep"))return;
    const text=[...document.querySelectorAll("#hsText small")].map(s=>s.textContent).join(" ")+" "+(document.querySelector("#hsRoot h1")||{}).textContent;
    const RX={lea:/L[ée]a\b/,karim:/Karim/,clara:/Clara/,grandpere:/grand-p[èe]re|nonno|abuelo|av[ôo]\b|grandfather|grandpa|Gro[ßs]vater|\bOpa\b|\bopa\b|j-jedd|jeddou/i,ines:/In[èe]s/,tomas:/Tom[áa]s/,nora:/\bNora\b/};
    const here=Object.keys(P).filter(id=>unlocked(id)&&RX[id].test(text.normalize("NFC")));
    if(!here.length)return;q.insertAdjacentHTML("beforebegin",`<div class="pp-ep">${here.slice(0,3).map(id=>`<button type="button" data-pp="${id}"><span aria-hidden="true">${P[id].ic}</span> ${E(T("Parler avec"))} <b data-noi18n>${E(T(P[id].n))}</b></button>`).join("")}</div>`)});
  obs.observe(document.body,{childList:true,subtree:true});

  if(typeof I18N!=="undefined"){const K=["Parle avec les personnages","Ils te parlent dans ta langue d'apprentissage, à ton niveau, et se souviennent de ce qu'ils ont vécu dans l'histoire.","Personnage à découvrir","Il apparaît plus loin dans l'histoire.","Parler avec","Grand-père",LABEL.lea,LABEL.karim,LABEL.clara,LABEL.grandpere,LABEL.ines,LABEL.tomas,LABEL.nora,"Fermer","Personnage de l'histoire","Changer"];
    const V={it:["Parla con i personaggi","Ti parlano nella lingua che impari, al tuo livello, e ricordano quello che hanno vissuto nella storia.","Personaggio da scoprire","Compare più avanti nella storia.","Parla con","Nonno","La tua amica canadese, la viaggiatrice","Il coinquilino di Sam a Montréal","La sorella di Sam","Il nonno dei proverbi","L'ex collega di Sam","L'amico argentino arrivato a Montréal","La vicina di Sam","Chiudi","Personaggio della storia","Cambia"],
      es:["Habla con los personajes","Te hablan en el idioma que aprendes, a tu nivel, y recuerdan lo que han vivido en la historia.","Personaje por descubrir","Aparece más adelante en la historia.","Hablar con","Abuelo","Tu amiga canadiense, la viajera","El compañero de piso de Sam en Montreal","La hermana de Sam","El abuelo de los refranes","La antigua compañera de Sam","El amigo argentino recién llegado a Montreal","La vecina de Sam","Cerrar","Personaje de la historia","Cambiar"],
      pt:["Fala com as personagens","Falam contigo na língua que aprendes, ao teu nível, e lembram-se do que viveram na história.","Personagem por descobrir","Aparece mais à frente na história.","Falar com","Avô","A tua amiga canadiana, a viajante","O colega de casa do Sam em Montreal","A irmã do Sam","O avô dos provérbios","A antiga colega do Sam","O amigo argentino que chegou a Montreal","A vizinha do Sam","Fechar","Personagem da história","Mudar"],
      en:["Talk with the characters","They talk to you in the language you're learning, at your level, and remember what happened to them in the story.","Character to discover","Appears later in the story.","Talk with","Grandpa","Your Canadian friend, the traveller","Sam's flatmate in Montreal","Sam's sister","The grandpa of proverbs","Sam's former colleague","The Argentinian friend new to Montreal","Sam's neighbour","Close","Character from the story","Change"],
      de:["Sprich mit den Figuren","Sie sprechen mit dir in deiner Lernsprache, auf deinem Niveau, und erinnern sich an das, was sie in der Geschichte erlebt haben.","Figur noch zu entdecken","Taucht später in der Geschichte auf.","Sprechen mit","Opa","Deine kanadische Freundin, die Reisende","Sams Mitbewohner in Montreal","Sams Schwester","Der Opa mit den Sprichwörtern","Sams ehemalige Kollegin","Der argentinische Freund, neu in Montreal","Sams Nachbarin","Schließen","Figur aus der Geschichte","Wechseln"],
      nl:["Praat met de personages","Ze praten met je in de taal die je leert, op jouw niveau, en herinneren zich wat ze in het verhaal hebben meegemaakt.","Personage om te ontdekken","Komt later in het verhaal voor.","Praten met","Opa","Je Canadese vriendin, de reiziger","De huisgenoot van Sam in Montreal","De zus van Sam","De opa van de spreekwoorden","De oud-collega van Sam","De Argentijnse vriend, net in Montreal","De buurvrouw van Sam","Sluiten","Personage uit het verhaal","Wisselen"],
      ary:["Hder m3a ch-chakhsiyat","Kayhedrou m3ak b l-lougha lli kat3ellem, f l-mostawa dyalek, w 3a9lin 3la ach 3aychou f l-7kaya.","Chakhsiya mazal ma tktachfatch","Katban mn b3d f l-7kaya.","Hder m3a","J-jedd","Sa7btek l-kanadiya, l-msafra","Lli saken m3a Sam f Montréal","Khet Sam","J-jedd d l-amthal","Sa7bat Sam f l-khedma l-9dima","S-sa7b l-argentini lli wsel l Montréal","Jarat Sam","Sedd","Chakhsiya mn l-7kaya","Beddel"]};
    for(const l in V){I18N[l]=I18N[l]||{};K.forEach((k,i)=>{if(I18N[l][k]==null)I18N[l][k]=V[l][i]})}}
  const css=document.createElement("style");css.id="castellum-personnages-css";css.textContent=`
.pp-entry{align-self:flex-start;min-height:46px;padding:0 14px;border:2.5px solid var(--af-edge);border-radius:12px;background:var(--surface);color:var(--ink);font-weight:800;cursor:pointer}
.pp-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.pp-list button,.pp-list .locked{width:100%;display:flex;align-items:center;gap:12px;padding:12px;border:2.5px solid var(--af-edge);border-radius:14px;background:var(--surface);color:var(--ink);text-align:left;font:inherit;cursor:pointer;box-shadow:3px 3px 0 var(--af-edge)}
.pp-list .locked{opacity:.55;border-style:dashed;box-shadow:none;cursor:default}
.pp-av{flex:none;width:48px;height:48px;border-radius:50%;border:2.5px solid var(--af-edge);display:flex;align-items:center;justify-content:center;font-size:1.6rem;background:var(--gold-soft)}
.pp-t{flex:1;display:flex;flex-direction:column;min-width:0}.pp-t b{font-size:1.1rem}.pp-t small{color:var(--ink-2)}.pp-go{font-size:1.3rem}
.pp-ep{display:flex;flex-wrap:wrap;gap:8px}
.pp-ep button{min-height:44px;padding:0 14px;border:2.5px solid var(--af-edge);border-radius:999px;background:var(--surface);color:var(--ink);font-weight:700;cursor:pointer;box-shadow:2px 2px 0 var(--af-edge)}
.ac-persona{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid var(--line,#ddd)}
.ac-persona .pp-av{width:40px;height:40px;font-size:1.3rem}.ac-persona b{display:block}.ac-persona small{color:var(--ink-2)}
.ac-persona button{margin-left:auto;min-height:36px;padding:0 10px;border:2px solid var(--af-edge);border-radius:10px;background:var(--surface);color:var(--ink);font-weight:700;cursor:pointer}`;
  document.head.appendChild(css);
})();
