/* Langue de l'interface : la traduction de « Je parle » est chargée à la demande (voir app/00-i18n-boot.js).
   Quand la langue change (réglages, compte), on retient le choix pour le prochain démarrage
   et, si sa traduction n'est pas encore là, on la charge puis on réaffiche la page. */
(function(){
  if(typeof save!=="function"||typeof window.castellumLoadI18n!=="function")return;
  const ensure=()=>{try{localStorage.setItem("castellum-src",S.src)}catch(e){}
    if(!window.castellumI18nReady(S.src))window.castellumLoadI18n(S.src,ok=>{if(ok)try{render()}catch(e){}})};
  const ps=save;save=function(){const r=ps.apply(this,arguments);try{ensure()}catch(e){}return r};
  ensure();
})();
