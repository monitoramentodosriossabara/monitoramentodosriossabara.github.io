/* Abas Mapa, Histórico e Como funciona: troca de aba, endereço (#mapa, #historico, #como-funciona) e título. */
(()=>{
const tabs=[['t-mapa','tab-mapa'],['t-prever','tab-prever'],['t-hist','tab-hist']];
// move the prediction section into its own tab
const pv=document.getElementById('prever'); if(pv) document.getElementById('tab-prever').appendChild(pv);
const fd=document.querySelector('.finds'); if(fd) document.getElementById('tab-prever').prepend(fd);
const rg=document.getElementById('regua'); if(rg) document.getElementById('tab-prever').appendChild(rg);
const fo=document.getElementById('fontes'); if(fo) document.getElementById('tab-prever').appendChild(fo);
const NOMES={'tab-mapa':['mapa','Quais ruas alagam primeiro'],'tab-prever':['como-funciona','Como o painel funciona'],'tab-hist':['historico','Histórico das cheias']};
function show(id,user){tabs.forEach(([b,p])=>{const on=p===id;document.getElementById(b).setAttribute('aria-selected',on);document.getElementById(p).hidden=!on;});
  document.getElementById('tit').textContent=NOMES[id][1];
  if(user){try{history.replaceState(null,'','#'+NOMES[id][0])}catch(e){} scrollTo(0,0);}
  setTimeout(()=>{window._riskMap&&window._riskMap.invalidateSize();typeof smap!=='undefined'&&smap&&smap.invalidateSize();},50);
  try{localStorage.setItem('aba',id)}catch(e){}}
tabs.forEach(([b,p])=>document.getElementById(b).onclick=()=>show(p,true));
addEventListener('hashchange',()=>{const t={mapa:'tab-mapa',prever:'tab-prever','como-funciona':'tab-prever',historico:'tab-hist'}[location.hash.slice(1)];if(t)show(t);});
const h=location.hash.replace('#','');const fromHash={mapa:'tab-mapa',prever:'tab-prever','como-funciona':'tab-prever',historico:'tab-hist'}[h];
let saved=null;try{saved=localStorage.getItem('aba')}catch(e){}
show(fromHash||saved||'tab-mapa');
})();
