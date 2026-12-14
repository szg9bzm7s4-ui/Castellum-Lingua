/* Grec ancien : parcours propre, pensé pour apprendre à lire les Grecs (même principe que le latin, app/48-latin.js).
   Les données viennent de data/grec/parcours.js (window.__GRC_PATH) : pour chaque niveau, des lieux
   { n, d, items: [[grc, fr, en, it, es, pt, de, nl, ary], …] }.
   Un niveau présent dans __GRC_PATH remplace, pour le grec ancien seulement, l'ancien parcours calqué sur la vie
   moderne ; un niveau absent garde l'ancien parcours. Sous chaque phrase, une translittération est calculée
   automatiquement (kalḕ hēméra). */
(function(){
  const P=window.__GRC_PATH;
  if(!P||typeof LEVELS==="undefined"||typeof SETMAP==="undefined")return;
  const COL=typeof COLS!=="undefined"?COLS:["fr","it","es","pt","en","de","nl","ary"];
  const IX={fr:1,en:2,it:3,es:4,pt:5,de:6,nl:7,ary:8};

  /* Translittération scientifique simple du grec polytonique : φ ph, χ kh, θ th, η ē, ω ō, esprit rude h, accents gardés. */
  const BASE={α:"a",β:"b",γ:"g",δ:"d",ε:"e",ζ:"z",η:"ē",θ:"th",ι:"i",κ:"k",λ:"l",μ:"m",ν:"n",ξ:"x",ο:"o",π:"p",ρ:"r",σ:"s",ς:"s",τ:"t",υ:"y",φ:"ph",χ:"kh",ψ:"ps",ω:"ō"};
  const VOW=new Set(["α","ε","η","ι","ο","υ","ω"]);
  function translit(txt){
    const out=[];const d=String(txt).normalize("NFD");
    // regrouper chaque lettre de base avec ses diacritiques
    const G=[];for(const ch of d){if(/[̀-ͯ]/.test(ch)&&G.length)G[G.length-1].m+=ch;else G.push({c:ch,m:""})}
    for(let i=0;i<G.length;i++){
      const g=G[i],lo=g.c.toLowerCase(),up=g.c!==lo;
      if(!BASE[lo]){out.push(g.c+g.m.replace(/[̓̔ͅ]/g,""));continue}
      let s=BASE[lo];
      const nx=G[i+1],nlo=nx?nx.c.toLowerCase():"";
      // diphtongues αυ, ευ, ηυ, ου : υ → u ; γ nasal devant γ κ ξ χ
      if(lo==="υ"&&i>0&&["α","ε","η","ο"].includes(G[i-1].c.toLowerCase())&&!/̈/.test(g.m))s="u";
      if(lo==="γ"&&["γ","κ","ξ","χ"].includes(nlo))s="n";
      let rough=/̔/.test(g.m);
      // l'esprit d'une diphtongue est écrit sur la 2e voyelle : on le reporte au début
      if(VOW.has(lo)&&nx&&VOW.has(nlo)&&/̔/.test(nx.m)&&(nlo==="ι"||nlo==="υ"))rough=true;
      // 2e voyelle d'une diphtongue : son esprit a déjà été écrit sur la 1re
      if((lo==="ι"||lo==="υ")&&i>0&&VOW.has(G[i-1].c.toLowerCase())&&!/\u0308/.test(g.m))rough=false;
      if(lo==="ρ"&&rough){s="rh";rough=false}
      const acc=(g.m.match(/[́̀͂]/)||[""])[0].replace("͂","̂");
      const isub=/ͅ/.test(g.m)?"i":"";
      let piece=s;
      if(acc){const v=piece.normalize("NFD");piece=(v[0]+(v.length>1&&v[1]==="̄"?"̄":"")+acc+v.slice(v[1]==="̄"?2:1)).normalize("NFC")}
      piece+=isub;
      if(rough)piece="h"+piece;
      if(up)piece=piece.charAt(0).toUpperCase()+piece.slice(1);
      out.push(piece);
    }
    return out.join("").normalize("NFC").replace(/;/g,"?").replace(/·/g,";");
  }
  window.castellumGrcTranslit=translit;
  // Voix : le grec ancien est lu par une voix grecque moderne (prononciation moderne, faute de mieux)
  try{if(typeof L!=="undefined"&&L.grc&&!L.grc.t)L.grc.t="el-GR"}catch(e){}
  // Les titres en majuscules (CSS) perdent les accents et les esprits du grec : on garde la casse d'origine
  try{const st=document.createElement("style");st.id="castellum-grec-css";
    st.textContent='[lang="grc"],[lang="grc"] *,:is(h1,h2,h3,h4,b,strong,small):has(> [lang="grc"]){text-transform:none!important}';
    document.head.appendChild(st)}catch(e){}
  // Titres stylés en majuscules hors des balises lang : on repère le texte grec et on garde sa casse
  try{const GR=/[\u0370-\u03ff\u1f00-\u1fff]/;let pend=0;
    const fix=()=>{pend=0;if(typeof S==="undefined"||S.tgt!=="grc")return;
      document.querySelectorAll("h1,h2,h3,h4,button b,button strong,.vl-eyebrow,.sn-eyebrow").forEach(el=>{if(GR.test(el.textContent)&&el.style.textTransform!=="none")el.style.textTransform="none"})};
    new MutationObserver(()=>{if(!pend){pend=1;requestAnimationFrame(fix)}}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}

  const byLv={};
  Object.keys(P).forEach(lv=>{byLv[lv]=[];(P[lv]||[]).forEach((U,k)=>{
    const id="grc"+lv.toLowerCase()+"u"+k;
    const items=U.items.map(r=>COL.map(c=>r[IX[c]]||r[2]));
    const set={id,n:U.n,d:U.d,h:200+(k*23)%160,kind:"unit",lv,items,only:{tgt:"grc"},grc:true};
    SETMAP[id]=set;try{SETS.push(set)}catch(e){}
    BUILT["grc>"+id]=U.items.map(r=>({t:r[0],p:translit(r[0])}));
    byLv[lv].push(set)})});
  Object.keys(byLv).forEach(lv=>{const L=LEVELS[lv];if(!L||!byLv[lv].length)return;
    const d=Object.getOwnPropertyDescriptor(L,"units");const prev=d&&d.get?d.get:(()=>d?d.value:[]);
    Object.defineProperty(L,"units",{configurable:true,get(){return (typeof S!=="undefined"&&S.tgt==="grc")?byLv[lv]:prev.call(L)}})});
})();
