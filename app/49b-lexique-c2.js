/* Lexique C2 : ajoute à chaque lieu du niveau C2 les 10 mots ou expressions riches de data/lessico-c2.js
   (8 langues principales). Même principe que app/49-units-extra.js : les lignes s'ajoutent aux phrases du lieu. */
(function(){const X=window.__LEXIQUE_C2;if(!X||typeof SETMAP==="undefined")return;
  for(const id in X){const set=SETMAP[id];if(!set||!Array.isArray(set.items)||set.__lx)continue;set.__lx=1;
    const have=new Set(set.items.map(c=>Array.isArray(c)?c[1]:""));
    X[id].split("\n").forEach(r=>{const c=r.split("|");if(c.length===8&&!have.has(c[1]))set.items.push(c)})}})();
