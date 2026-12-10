/* Lexique enrichi : ajoute à chaque lieu les mots ou expressions de data/lexique/*.js (A1 → C1, puis la 2e série *-2.js de A1 à C2)
   et de data/lessico-c2.js (C2), 10 par lieu, en 8 langues. Même principe que app/49-units-extra.js :
   les lignes s'ajoutent aux phrases du lieu, sans doublon. */
(function(){if(typeof SETMAP==="undefined")return;
  const add=(X,tag)=>{if(!X)return;for(const id in X){const set=SETMAP[id];if(!set||!Array.isArray(set.items))continue;
    set.__lx=set.__lx||{};if(set.__lx[tag])continue;set.__lx[tag]=1;
    const have=new Set(set.items.map(c=>Array.isArray(c)?String(c[1]).toLowerCase():""));
    X[id].split("\n").forEach(r=>{const c=r.split("|");if(c.length===8&&!have.has(c[1].toLowerCase())){have.add(c[1].toLowerCase());set.items.push(c)}})}};
  add(window.__LEXIQUE,"lx");add(window.__LEXIQUE_C2,"c2");(window.__LEXIQUES||[]).forEach((X,i)=>add(X,"s"+i))})();
