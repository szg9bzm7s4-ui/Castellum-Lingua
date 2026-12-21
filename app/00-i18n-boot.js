/* Traductions de l'interface chargées à la demande.
   Les textes de l'interface sont écrits en français ; leurs traductions (environ 190 Ko par langue)
   sont dans data/i18n/<langue>.js. Au démarrage, on ne charge que la langue « Je parle » enregistrée :
   un francophone ne télécharge plus aucune traduction (1,3 Mo de moins à charger et à lire).
   Si la langue change en cours de route, castellumLoadI18n la charge puis réaffiche la page.
   L'empreinte V de chaque fichier est mise à jour par scripts/version.py. */
(function(){
  var V={"ary":"c9530d44","de":"9c7271a0","en":"ee7d0d62","es":"b06a8689","gloses":"89e2575d","it":"c3d3d8b4","nl":"fe30cc1f","pt":"02e5b997"};
  window.I18N=window.I18N||{};
  var done={};
  function url(l){return "data/i18n/"+l+".js?v="+V[l]}
  function saved(){try{var x=localStorage.getItem("castellum-src");if(x)return x;var r=localStorage.getItem("castellum-lingua-v2");if(r){var s=JSON.parse(r);if(s&&s.src)return s.src}}catch(e){}return "fr"}
  var l=saved();
  if(V[l]){done[l]=true;done.gloses=true;document.write('<script src="'+url(l)+'"><\/script><script src="'+url("gloses")+'"><\/script>')}
  window.castellumLoadI18n=function(l,cb){
    if(!V[l]||done[l]){if(cb)cb(false);return}
    done[l]=true;var s=document.createElement("script");s.src=url(l);
    s.onload=function(){if(cb)cb(true)};if(!done.gloses){done.gloses=true;var g=document.createElement("script");g.src=url("gloses");document.head.appendChild(g)}s.onerror=function(){done[l]=false;if(cb)cb(false)};document.head.appendChild(s)};
  window.castellumI18nReady=function(l){return !V[l]||!!done[l]};
})();
