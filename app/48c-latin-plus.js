/* Latin : lieux ajoutés au parcours de app/48-latin.js (données : data/latin/plus.js, window.__LA_PLUS).
   A1-A2 : le corps, les animaux, le repas, l'école, la nature, les questions ; le marché, le voyage, l'armée, le cirque, les sentiments, les comparatifs.
   B2 : déponents, irréguliers, gérondif, subordonnées, interrogation indirecte, style indirect.
   C1 : métrique, rhétorique, latin d'Église et médiéval, latin vivant, inscriptions.
   C2 : Horace (Odes I, 11), Sénèque (Lettres, 1, 1), Ovide (Métamorphoses I, 1-7).
   Les nouveaux lieux viennent APRÈS les lieux existants de chaque niveau : la progression déjà enregistrée
   (clés par numéro de lieu) reste juste. */
(function(){
  const P=window.__LA_PLUS;
  if(!P||typeof LEVELS==="undefined"||typeof SETMAP==="undefined")return;
  const COL=typeof COLS!=="undefined"?COLS:["fr","it","es","pt","en","de","nl","ary"];
  const IX={fr:1,en:2,it:3,es:4,pt:5,de:6,nl:7,ary:8};
  Object.keys(P).forEach(lv=>{const L=LEVELS[lv];if(!L)return;
    const extra=(P[lv]||[]).map((U,k)=>{const id="lap"+lv.toLowerCase()+"u"+k;
      const set={id,n:U.n,d:U.d,h:20+(k*31)%300,kind:"unit",lv,items:U.items.map(r=>COL.map(c=>r[IX[c]]||r[2])),only:{tgt:"la"},latin:true};
      SETMAP[id]=set;try{SETS.push(set)}catch(e){}
      BUILT["la>"+id]=U.items.map(r=>({t:r[0],p:""}));
      return set});
    if(!extra.length)return;
    const d=Object.getOwnPropertyDescriptor(L,"units");const prev=d&&d.get?d.get:(()=>d?d.value:[]);
    Object.defineProperty(L,"units",{configurable:true,get(){const base=prev.call(L);
      return (typeof S!=="undefined"&&S.tgt==="la")?base.concat(extra):base}})});
})();
