/* Janela "Fontes dos dados". */
(()=>{const d=document.getElementById('dlgFontes');if(!d)return;
const open=()=>{try{d.showModal()}catch(e){d.setAttribute('open','')}};
document.querySelectorAll('[data-fontes]').forEach(b=>b.addEventListener('click',open));
document.getElementById('dlgFecha').addEventListener('click',()=>d.close());
d.addEventListener('click',e=>{if(e.target===d)d.close()});
if(location.hash==='#fontes')open();})();
