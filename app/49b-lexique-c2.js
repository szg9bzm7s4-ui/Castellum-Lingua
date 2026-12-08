/* Lexique enrichi : ajoute à chaque lieu les mots ou expressions de data/lexique/*.js (A1 → C1)
   et de data/lessico-c2.js (C2), 10 par lieu, en 8 langues. Même principe que app/49-units-extra.js :
   les lignes s'ajoutent aux phrases du lieu, sans doublon. */
(function(){if(typeof SETMAP==="undefined")return;
  const add=X=>{if(!X)return;for(const id in X){const set=SETMAP[id];if(!set||!Array.isArray(set.items))continue;
    set.__lx=set.__lx||{};if(set.__lx[X===window.__LEXIQUE_C2?"c2":"lx"])continue;set.__lx[X===window.__LEXIQUE_C2?"c2":"lx"]=1;
    const have=new Set(set.items.map(c=>Array.isArray(c)?String(c[1]).toLowerCase():""));
    X[id].split("\n").forEach(r=>{const c=r.split("|");if(c.length===8&&!have.has(c[1].toLowerCase())){have.add(c[1].toLowerCase());set.items.push(c)}})}};
  add(window.__LEXIQUE);add(window.__LEXIQUE_C2)})();
