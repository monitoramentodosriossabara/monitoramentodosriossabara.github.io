const CORES=['--s0','--s1','--s2','--s3'];
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt=(v,d=2)=>v==null||isNaN(v)?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const hora=iso=>iso?new Date(iso).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
const NS='http://www.w3.org/2000/svg';
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
async function api(p){const r=await fetch(URL_API+p,{headers:{apikey:KEY}});if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}

const ESCALA={velhas:{max:750,lim:[450,565,670],nomes:['subindo 4,50','Roças Grandes 5,65','Caieira 6,70']},
  sabara:{max:520,lim:[269,359,448],nomes:['2,69 (Cemaden)','alerta 3,59','transborda 4,48']}};
const TIT=['Rio normal: sem risco de enchente agora','Rio subindo: fique atento','Rio alto: risco de enchente','Rio muito alto: risco alto de enchente'];
let nivelGeral=0, sitCache=null;
let vazaoRaposos=null;
const GUIA=q=>q==null?null:q>=400?['Emergência','--s3']:q>=150?['Alerta','--s2']:q>=100?['Atenção','--s1']:['Normal','--s0'];
function cards(sit,res){
  sitCache=sit;
  const box=document.getElementById('cards');box.innerHTML='';
  const by=Object.fromEntries(res.map(r=>[r.codigo,r]));
  for(const s of sit){
    const velhas=s.rio==='Rio das Velhas', sensor=!!(s.onde&&s.onde.includes('Longitudinal'));
    const ref=velhas?by['41200430']:(sensor?by['315670023H']:by['41210001']); // chuva do Rio Sabará: pluviômetro da Av. Longitudinal
    const cor=css(CORES[s.nivel_alerta]||'--s0');
    const d=document.createElement('div');d.className='rio';d.style.setProperty('--c',cor);
    const varr=s.variacao_3h_cm;
    const tend=varr==null?'':(varr>5?'subindo':varr<-5?'baixando':'estável')+' ('+(varr>0?'+':'')+fmt(varr/100)+' m em 3 h)';
    const onde=!s.onde?'':s.onde.includes('Raposos')?'medido em Raposos':sensor?'medido em Sabará, Av. Longitudinal':'medido em Caeté';
    const esc=velhas?ESCALA.velhas:(sensor?ESCALA.sabara:null);
    let barra='';
    if(esc&&s.nivel_referencia_cm!=null){
      const pc=v=>Math.max(0,Math.min(100,v/esc.max*100));
      barra=`<div class="barwrap"><div class="bar" style="--t1:${pc(esc.lim[0])}%;--t2:${pc(esc.lim[1])}%;--t3:${pc(esc.lim[2])}%"></div><span class="mk" style="left:${pc(s.nivel_referencia_cm)}%"></span></div>
      <div class="sc"><span style="left:0">0</span><span style="left:${pc(esc.lim[0])}%">${esc.nomes[0]}</span><span style="left:100%">${fmt(esc.max/100,1)} m</span></div>`;
    }
    d.innerHTML=`<div class="l"><span class="nm">${s.rio}<small>${onde}</small></span><span class="v">${fmt(s.nivel_referencia_cm/100)} m<small></small></span></div>${barra}
      <p class="info">${tend?tend+' · ':''}chuva 6 h / 24 h: ${fmt(ref?.chuva_6h,0)} / ${fmt(ref?.chuva_24h,0)} mm · leitura ${hora(s.ultima_leitura)}</p>
      <p class="info guia"></p>
      <p class="motivo"></p>`;
    {const g=d.querySelector('.guia');const gg=velhas?GUIA(vazaoRaposos):null;
     if(gg){g.innerHTML=`Vazão em Raposos: <b>${fmt(vazaoRaposos,0)} m³/s</b> · guia da Defesa Civil: <b style="color:${css(gg[1])}">${gg[0].toLowerCase()}</b> (atenção a partir de 100 m³/s, alerta 150, emergência 400)`;}else g.remove();}
    d.querySelector('.v small').textContent=s.estagio;
    if(s.nivel_alerta>0)d.querySelector('.motivo').textContent=s.motivo;else d.querySelector('.motivo').remove();
    box.appendChild(d);
  }
  heroRios();
}
let dcHero='';
function heroRios(){
  if(!sitCache)return;
  const n=Math.max(0,...sitCache.map(s=>s.nivel_alerta||0));nivelGeral=n;
  const hero=document.getElementById('hero');hero.style.setProperty('--c',css(CORES[n]));{const lm=document.getElementById('linkmapa');if(lm)lm.hidden=n===0;}
  const pior=sitCache.find(s=>(s.nivel_alerta||0)===n);
  document.getElementById('herok').textContent=n?pior.estagio:'Rio normal';
  document.getElementById('heroh').textContent=TIT[n];
  const txt=n?sitCache.filter(s=>s.nivel_alerta>0).map(s=>s.rio+': '+s.motivo).join(' '):'O Rio das Velhas e o Rio Sabará estão no nível normal.';
  document.getElementById('herop').textContent=txt+(dcHero?' '+dcHero:'');
}

function grafico(host,serie,opt){
  host.innerHTML='';
  const W=Math.max(320,Math.round(host.clientWidth||860)),R=W<600?92:150,L=44,T=12,ch=W<600?150:170,H=ch+(opt.chuva?110:50);
  const t1=Date.now(),t0=t1-72*3600e3,x=t=>L+(t-t0)/(t1-t0)*(W-L-R);
  const nv=serie.filter(p=>p.nivel_cm!=null);
  const vmax=Math.max(opt.ymin, ...nv.map(p=>p.nivel_cm))*1.08;
  const y=v=>T+ch-v/vmax*ch;
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':opt.titulo});
  const step=vmax>500?200:vmax>200?100:50;
  for(let g=0;g<=vmax;g+=step){el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:css('--grid')},svg);const t=el('text',{x:L-6,y:y(g)+4,'text-anchor':'end'},svg);t.textContent=fmt(g/100,1)+' m';}
  for(let d=new Date(t0);d<=t1;d=new Date(d.getTime()+3600e3)){const hh=Number(d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',hour12:false}));if(hh%(W<600?24:12))continue;const t=el('text',{x:x(d),y:T+ch+16,'text-anchor':'middle'},svg);t.textContent=d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'})+' '+String(hh).padStart(2,'0')+'h';}
  (opt.limites||[]).forEach(([v,lab,cor])=>{if(v>vmax)return;el('line',{x1:L,x2:W-R,y1:y(v),y2:y(v),stroke:css(cor),'stroke-dasharray':'5 4','stroke-width':1.5},svg);const t=el('text',{x:W-R+6,y:y(v)+4},svg);t.textContent=W<600?fmt(v/100)+' m':fmt(v/100)+' m · '+lab;});
  let p='';nv.forEach(q=>{p+=(p?'L':'M')+x(new Date(q.datahora))+','+y(q.nivel_cm);});
  el('path',{d:p,fill:'none',stroke:css(opt.cor),'stroke-width':2.4},svg);
  if(nv.length){const u=nv[nv.length-1];el('circle',{cx:x(new Date(u.datahora)),cy:y(u.nivel_cm),r:4,fill:css(opt.cor)},svg);}
  if(opt.chuva){
    // chuva por hora
    const hrs={};serie.forEach(q=>{if(q.chuva_mm){const k=Math.floor(new Date(q.datahora)/3600e3);hrs[k]=(hrs[k]||0)+q.chuva_mm;}});
    const cy0=T+ch+28,chh=H-cy0-8,cm=Math.max(20,...Object.values(hrs));
    const bw=(W-L-R)/72*0.8;
    Object.entries(hrs).forEach(([k,v])=>{const h=v/cm*chh;el('rect',{x:x(k*3600e3)-bw/2,y:cy0+chh-h,width:bw,height:h,fill:css('--chuva'),rx:1},svg);});
    el('line',{x1:L,x2:W-R,y1:cy0+chh,y2:cy0+chh,stroke:css('--grid')},svg);
    const t2=el('text',{x:W-R+6,y:cy0+12},svg);t2.textContent=opt.chuvaLab||'Chuva por hora';
    const t=el('text',{x:W-R+6,y:cy0+26},svg);t.textContent='(máx. '+fmt(cm,0)+' mm)';
  }
  if(!nv.length){const t=el('text',{x:W/2,y:T+ch/2,'text-anchor':'middle'},svg);t.textContent='Sem leituras nas últimas 72 h';}
  host.appendChild(svg);
}

// 315670023H (Av. Longitudinal): em novembro/2026 as leituras de chuva eram baixas e quase constantes; voltou à tabela em 10/12/2026 (26 mm em 1 h, junto com a subida do nível), em observação
const SEMREG={'41180001':'chuva desde 29/10/2026, nível desde 13/10'};
const PLUV=[['Sabará','315670023H','Av. Longitudinal (ponte)'],['Sabará','CEM-6224','Borba Gato'],['Sabará','CEM-6211','Ravena'],['Sabará','CEM-6222','N. S. de Fátima'],['Sabará','CEM-3126','Santa Inês'],
 ['Caeté','41210001','Centro (ANA)'],['Caeté','CEM-6218','Penedia'],['Caeté','CEM-6217','José Brandão'],['Caeté','CEM-6219','Cidade Jardim'],['Caeté','CEM-6680','Sensor do Cemaden (nível com defeito)'],
 ['Nova Lima','CEM-4256','Honório Bicalho'],['Nova Lima','41193000','Rio do Peixe (ANA)'],['Nova Lima','CEM-4153','Jardim Canadá'],
 ['Rio Acima','41195050','Rio das Velhas (ANA)'],['Itabirito','CEM-19403','Itabirito'],['Itabirito','41180001','Acima da cidade (ANA)']];
const ABERTAS=new Set();
function chuvaTab(res){
  const by=Object.fromEntries(res.map(r=>[r.codigo,r])),agora=Date.now();
  const cel=(v,d,lim)=>{if(v==null)return '<td class="n">—</td>';const c=lim&&v>=lim[1]?'--s2':lim&&v>=lim[0]?'--s1':null;return `<td class="n"${c?` style="font-weight:700;color:${css(c)}"`:''}>${fmt(v,d)}</td>`;};
  const off=[];
  let ultCid='';
  const resumo={};
  for(const [cid,cod] of PLUV){const r=by[cod];const o=resumo[cid]||(resumo[cid]={n:0,max6:null,max1:null});o.n++;if(r){const u=r.ultima_chuva?new Date(r.ultima_chuva).getTime():0;if(u&&agora-u<=3*3600e3){if(r.chuva_6h!=null)o.max6=Math.max(o.max6??0,r.chuva_6h);if(r.chuva_1h!=null)o.max1=Math.max(o.max1??0,r.chuva_1h);}}}
  const rows=PLUV.map(([cid,cod,loc])=>{const r=by[cod];const ult=r&&r.ultima_chuva?new Date(r.ultima_chuva).getTime():0;const velho=!ult||agora-ult>3*3600e3;
    if(velho){off.push(cid+' – '+loc+(ult?' (última '+hora(r.ultima_chuva)+')':' ('+(SEMREG[cod]||'sem dado')+')'));}
    const ab=ABERTAS.has(cid);
    const q=resumo[cid],txt=q.max6==null?'sem leitura recente':'maior chuva em 6 h: '+fmt(q.max6,0)+' mm';
    const cab=cid!==ultCid?`<tr class="cid"><td colspan="6"><button type="button" class="cidb" data-cid="${cid}" aria-expanded="${ab}"><span class="seta" aria-hidden="true">▸</span><span class="cn">${cid}</span><span class="cr">${q.n} ${q.n>1?'pluviômetros':'pluviômetro'} · ${txt}</span></button></td></tr>`:'';ultCid=cid;
    return cab+`<tr class="est" data-c="${cid}"${ab?'':' hidden'}${velho?' style="opacity:.55"':''}><td style="white-space:normal;min-width:140px">${loc}</td>`+(velho?'<td class="n">—</td><td class="n">—</td><td class="n">—</td><td class="n">—</td>':
      cel(r.chuva_1h,1)+cel(r.chuva_6h,0,[30,60])+cel(r.chuva_24h,0,[50,100])+cel(r.chuva_72h,0,[120,200]))+`<td>${velho?'<i>sem registro'+(ult?' · última '+hora(r.ultima_chuva):(SEMREG[cod]?' · '+SEMREG[cod]:''))+'</i>':hora(r.ultima_chuva)}</td></tr>`;}).join('');
  const tc=document.getElementById('tabchuva');
  if(!tc.dataset.ev){tc.dataset.ev='1';tc.addEventListener('click',e=>{const b=e.target.closest('.cidb');if(!b)return;const c=b.dataset.cid,ab=b.getAttribute('aria-expanded')!=='true';ab?ABERTAS.add(c):ABERTAS.delete(c);b.setAttribute('aria-expanded',ab);tc.querySelectorAll('tr.est').forEach(tr=>{if(tr.dataset.c===c)tr.hidden=!ab;});});}
  document.getElementById('tabchuva').innerHTML='<thead><tr><th>Pluviômetro</th><th class="n">1 h (mm)</th><th class="n">6 h</th><th class="n">24 h</th><th class="n">72 h</th><th>Última leitura</th></tr></thead><tbody>'+rows+'</tbody>';
  document.getElementById('pluvoff').textContent=off.length?'Sem leitura nas últimas 3 horas (em cinza): '+off.join(', ')+'. Av. Longitudinal em observação: em novembro as leituras de chuva eram baixas e quase constantes (0 a 0,4 mm/h); em 10/12 registrou 26 mm em 1 h, junto com a subida do nível. Fora da tabela: Raposos (ANA) não transmite chuva desde pelo menos 29/09/2026. Cemaden fora do ar há meses: Raposos (Água Limpa), Rio Acima (Morgans), Caeté (Bom Sucesso) e cinco de Nova Lima.':'Av. Longitudinal em observação: em novembro as leituras de chuva eram baixas e quase constantes (0 a 0,4 mm/h); em 10/12 registrou 26 mm em 1 h, junto com a subida do nível. Fora da tabela: Raposos (ANA) não transmite chuva desde pelo menos 29/09/2026. Cemaden fora do ar há meses: Raposos (Água Limpa), Rio Acima (Morgans), Caeté (Bom Sucesso) e cinco de Nova Lima.';
}

const ORD=['315670023H','41210001','41200430','41195050','41193000','41180500'];
const CID_REG={'315670023H':'Sabará','41200430':'Raposos','41210001':'Caeté','41195050':'Rio Acima','41193000':'Nova Lima','41180500':'Itabirito'};
const ORD_CID=['Sabará','Raposos','Caeté','Rio Acima','Nova Lima','Itabirito'];
const ABERTAS2=new Set();
function tabela(res){
  const t=document.getElementById('tab');
  const lin=res.filter(r=>ORD.includes(r.codigo));
  const rows=ORD_CID.map(c=>{
    const rs=lin.filter(r=>CID_REG[r.codigo]===c).sort((a,b)=>ORD.indexOf(a.codigo)-ORD.indexOf(b.codigo));
    if(!rs.length)return '';
    const ab=ABERTAS2.has(c);
    const resumo=rs.map(r=>'nível '+fmt(r.nivel_cm/100)+' m').join(' · ');
    return `<tr class="cid"><td colspan="9"><button type="button" class="cidb" data-cid="${c}" aria-expanded="${ab}"><span class="seta" aria-hidden="true">▸</span><span class="cn">${c}</span><span class="cr">${rs.length} ${rs.length>1?'réguas':'régua'} · ${resumo}</span></button></td></tr>`+
     rs.map(r=>`<tr class="est" data-c="${c}"${ab?'':' hidden'}><td>${r.rio}</td><td>${r.nome}</td><td class="n">${fmt(r.nivel_cm/100)} m</td><td class="n">${fmt(r.max_24h_cm/100)} m</td><td class="n">${fmt(r.chuva_1h,1)}</td><td class="n">${fmt(r.chuva_6h,0)}</td><td class="n">${fmt(r.chuva_24h,0)}</td><td class="n">${fmt(r.chuva_72h,0)}</td><td>${hora(r.ultima_leitura)}</td></tr>`).join('');
  }).join('');
  if(!t.dataset.ev){t.dataset.ev='1';t.addEventListener('click',e=>{const bt=e.target.closest('.cidb');if(!bt)return;const c=bt.dataset.cid,ab=bt.getAttribute('aria-expanded')!=='true';ab?ABERTAS2.add(c):ABERTAS2.delete(c);bt.setAttribute('aria-expanded',ab);t.querySelectorAll('tr.est').forEach(tr=>{if(tr.dataset.c===c)tr.hidden=!ab;});});}
  t.innerHTML='<thead><tr><th>Rio</th><th>Onde é medido</th><th class="n">Nível</th><th class="n">Máx. 24 h</th><th class="n">Chuva 1 h</th><th class="n">6 h</th><th class="n">24 h</th><th class="n">72 h</th><th>Última leitura</th></tr></thead><tbody>'+rows+'</tbody>';
}

function origem(host,dados){
  host.innerHTML='';
  const EST=[['41180500','1. Rio Itabirito em Itabirito','--s1'],['41193000','2. Rio do Peixe em Nova Lima (abaixo de usina)','--s2'],['41195050','3. Rio das Velhas em Rio Acima','--s0'],['41200430','4. Rio das Velhas em Raposos','--velhas']];
  const W=Math.max(320,Math.round(host.clientWidth||860)),mob=W<600,R=mob?12:250,L=44,T=12,ch=mob?150:170,H=ch+40;
  const t1=Date.now(),t0=t1-72*3600e3,x=t=>L+(t-t0)/(t1-t0)*(W-L-R);
  const ser=EST.map(([c,n,cor])=>{const p=dados.filter(q=>q.estacao===c);const mn=p.length?Math.min(...p.map(q=>q.nivel_cm)):0;return {n,cor,p:p.map(q=>({t:new Date(q.datahora),v:q.nivel_cm-mn}))};});
  const vmax=Math.max(100,...ser.flatMap(s=>s.p.map(q=>q.v)))*1.1, y=v=>T+ch-v/vmax*ch;
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Subida de cada régua nas últimas 72 horas'});
  const step=vmax>400?200:vmax>200?100:50;
  for(let g=0;g<=vmax;g+=step){el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:css('--grid')},svg);const t=el('text',{x:L-6,y:y(g)+4,'text-anchor':'end'},svg);t.textContent='+'+fmt(g/100,1)+' m';}
  for(let d=new Date(t0);d<=t1;d=new Date(d.getTime()+3600e3)){const hh=Number(d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',hour12:false}));if(hh%(W<600?24:12))continue;const t=el('text',{x:x(d),y:T+ch+16,'text-anchor':'middle'},svg);t.textContent=d.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'})+' '+String(hh).padStart(2,'0')+'h';}
  const ys=[];
  ser.forEach(s=>{if(!s.p.length)return;let p='';s.p.forEach(q=>{p+=(p?'L':'M')+x(q.t)+','+y(q.v);});el('path',{d:p,fill:'none',stroke:css(s.cor),'stroke-width':2.2},svg);
    if(mob)return;const u=s.p[s.p.length-1];let yy=y(u.v)+4;while(ys.some(o=>Math.abs(o-yy)<13))yy+=13;ys.push(yy);
    const t=el('text',{x:W-R+6,y:yy,class:'lab'},svg);t.style.fill=css(s.cor);t.textContent=s.n;});
  host.appendChild(svg);
  if(mob||ser.some(s=>!s.p.length)){const ul=document.createElement('ul');ul.className='leg';ser.forEach(s=>{const li=document.createElement('li');li.innerHTML=`<i style="background:${css(s.cor)}"></i>`;li.append(s.n+(s.p.length?'':' — sem dado agora'));ul.appendChild(li);});host.appendChild(ul);}
}

// Chuva MEDIDA nos pluviômetros automáticos de Sabará (Cemaden). Nada de previsão nesta página.
const PLUV_SAB=[['315670023H','Av. Longitudinal'],['CEM-6224','Borba Gato'],['CEM-6211','Ravena'],['CEM-6222','N. S. de Fátima'],['CEM-3126','Santa Inês']];
function chuvaSab(res){
  const by=Object.fromEntries(res.map(r=>[r.codigo,r])),agora=Date.now();
  const vivos=PLUV_SAB.map(([c,l])=>({...by[c],loc:l})).filter(r=>r&&r.ultima_chuva&&agora-new Date(r.ultima_chuva).getTime()<=3*3600e3);
  const T=document.getElementById('sabT'),D=document.getElementById('sabD'),X=document.getElementById('sab72');
  if(!vivos.length){T.textContent='—';D.textContent='Os pluviômetros de Sabará estão sem leitura nas últimas 3 horas.';X.innerHTML='';return;}
  const mx=k=>vivos.reduce((a,r)=>(Number(r[k])||0)>(Number(a[k])||0)?r:a,vivos[0]);
  const h1=mx('chuva_1h'),h24=mx('chuva_24h'),h72=mx('chuva_72h');const c1=Number(h1.chuva_1h)||0;
  const hr=t=>new Date(t).toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
  T.textContent=fmt(c1,1)+' mm';
  D.innerHTML=(c1>=0.2?`<b>${c1>=10?'Chuva forte':c1>=2?'Chovendo':'Chuva fraca'}</b> na última hora`:'<b>Sem chuva</b> na última hora')+
    ` (maior valor: pluviômetro ${h1.loc}, leitura até ${hr(h1.ultima_chuva)})<br>Últimas 24 h: <b>${fmt(h24.chuva_24h,0)} mm</b> (${h24.loc})`;
  const v72=Number(h72.chuva_72h)||0, pc=Math.min(100,v72);
  X.innerHTML=`<p class="muted" style="margin:14px 0 6px">Últimas 72 h: <b>${fmt(v72,0)} mm</b> (${h72.loc}). O Plano Municipal de Gerenciamento de Riscos usa <b>100 mm em 72 h</b> como referência para a contingência.</p>
   <div class="barwrap"><div class="bar" style="--t1:50%;--t2:80%;--t3:99%"></div><span class="mk" style="left:${pc}%"></span></div>
   <div class="sc"><span style="left:0">0</span><span style="left:100%">100 mm</span></div>`;
}

function usinas(au){
  const st=document.getElementById('usinastatus');
  if(!au){st.textContent='Não foi possível ler as réguas das usinas agora.';return;}
  const sub=au.filter(u=>u.subida_cm>=40);
  if(!sub.length){st.style.setProperty('--c',css('--s0'));
    st.textContent='Réguas das usinas sem subida rápida nas últimas 3 horas.';return;}
  st.style.setProperty('--c',css('--s1'));
  st.textContent=sub.map(u=>`${u.nome}: subiu ${fmt(u.subida_cm/100)} m em cerca de 1 hora, com ${fmt(u.chuva_3h_local,0)} mm de chuva no local nas últimas 3 horas.`).join(' ')+
    (sub.some(u=>u.suspeita)?' Como choveu pouco ali, a subida pode vir de chuva mais acima ou de operação da usina; as réguas não permitem saber qual.':' A subida acompanha a chuva no local.');
}
function aguaChegando(ar){
  const box=document.getElementById('usinas');box.innerHTML='';
  const a=ar&&ar[0];if(!a||!a.ativo)return;
  const partes=[];
  if(a.subida_rio_acima_3h_cm>=60)partes.push(`O Rio das Velhas em Rio Acima subiu ${fmt(a.subida_rio_acima_3h_cm/100)} m nas últimas 3 horas.`);
  if(a.subida_usina_cm)partes.push(`A régua de ${a.usinas} subiu ${fmt(a.subida_usina_cm/100)} m em cerca de 1 hora.`);
  const sec=document.createElement('section');sec.className='card aviso';sec.style.borderLeftColor=css('--s1');sec.style.borderWidth='2px 2px 2px 6px';sec.style.borderColor=css('--s1');
  const p=document.createElement('p');p.innerHTML='<strong>Subida rápida rio acima.</strong> ';
  p.append(partes.join(' ')+' Essa água passa depois por Raposos e Sabará. Acompanhe o nível em Raposos logo abaixo.');
  sec.appendChild(p);box.appendChild(sec);
}


const SEV={Extreme:['--s3','Extremo'],Severe:['--s3','Grave'],Moderate:['--s2','Moderado'],Minor:['--s1','Baixo'],Unknown:['--s1','']};
async function alertasDC(){
  const box=document.getElementById('alertasdc');
  try{
    const al=await api('alertas_dc_ativos?select=*&order=enviado_em.desc&limit=5');
    box.innerHTML='';dcHero=al.length?'Há '+(al.length>1?al.length+' alertas oficiais':'um alerta oficial')+' da Defesa Civil em vigor para a região, veja abaixo.':'';heroRios();if(!al.length)return;
    const w=document.createElement('section');w.className='dcs';w.setAttribute('aria-label','Alertas da Defesa Civil');
    for(const a of al){
      const [cor,nome]=SEV[a.severidade]||SEV.Unknown;
      const d=document.createElement('div');d.className='dc';d.style.setProperty('--c',css(cor));
      d.innerHTML='<div class="k"></div><h2></h2><p class="t"></p><p class="i"></p><small></small>';
      d.querySelector('.k').textContent='Alerta oficial da Defesa Civil'+(nome?' · risco '+nome.toLowerCase():'');
      d.querySelector('h2').textContent=a.titulo||a.evento||'Alerta';
      const t=d.querySelector('.t');if(a.descricao&&a.descricao!==a.titulo)t.textContent=a.descricao;else t.remove();
      const i=d.querySelector('.i');if(a.instrucao)i.textContent=a.instrucao;else i.remove();
      d.querySelector('small').textContent='Enviado '+hora(a.enviado_em)+(a.fim?' · válido até '+hora(a.fim):'')+(a.emissor?' · '+a.emissor:'');
      w.appendChild(d);
    }
    box.appendChild(w);
  }catch(e){box.innerHTML='';}
}
async function carregar(){
  const st=document.getElementById('stxt'),dot=document.getElementById('dot');
  try{
    const desde=new Date(Date.now()-72*3600e3).toISOString();
    const [sit,res,lr,lc,col,lo,au,ar]=await Promise.all([
      api('situacao_rios?select=*'),
      api('ana_resumo?select=*'),
      api(`ana_leituras?select=datahora,nivel_cm,chuva_mm,vazao_m3s&estacao=eq.41200430&datahora=gte.${desde}&order=datahora`),
      api(`ana_leituras?select=datahora,nivel_cm,chuva_mm,estacao&estacao=in.(41210001,315670023H)&datahora=gte.${desde}&order=datahora`),
      api('ana_coletas?select=executado_em,ok&order=executado_em.desc&limit=1'),
      api(`ana_leituras?select=datahora,nivel_cm,estacao&estacao=in.(41180500,41193000,41195050,41200430)&nivel_cm=not.is.null&datahora=gte.${desde}&order=datahora`),
      api('alerta_usinas?select=*').catch(()=>null),
      api('alerta_rio_acima?select=*').catch(()=>null)]);
    {const q=lr.filter(x=>x.vazao_m3s!=null);vazaoRaposos=q.length?Number(q[q.length-1].vazao_m3s):null;}
    cards(sit,res); chuvaSab(res);
    grafico(document.getElementById('gvelhas'),lr,{cor:'--velhas',ymin:500,titulo:'Nível do Rio das Velhas em Raposos nas últimas 72 horas',
      limites:[[450,'rio subindo','--s1'],[565,'Roças Grandes','--s2'],[670,'Caieira / Ponte','--s3']]});
    const sens=lc.filter(q=>q.estacao==='315670023H'&&q.nivel_cm!=null), cae=lc.filter(q=>q.estacao==='41210001');
    const chLong=lc.filter(q=>q.estacao==='315670023H'&&q.chuva_mm!=null), chuvaSrc=chLong.length?chLong:cae, chNome=chLong.length?'Av. Longitudinal':'Caeté';
    const serieSab=(sens.length?sens.map(q=>({datahora:q.datahora,nivel_cm:q.nivel_cm,chuva_mm:null})):cae.map(q=>({datahora:q.datahora,nivel_cm:q.nivel_cm,chuva_mm:null}))).concat(chuvaSrc.map(q=>({datahora:q.datahora,nivel_cm:null,chuva_mm:q.chuva_mm})));
    serieSab.sort((x,y)=>new Date(x.datahora)-new Date(y.datahora));
    grafico(document.getElementById('gsabara'),serieSab,{cor:'--sabara',ymin:sens.length?500:150,chuva:true,chuvaLab:'Chuva em '+chNome,titulo:'Nível do Rio Sabará e chuva em '+chNome+' nas últimas 72 horas',
      limites:sens.length?[[269,'atenção (Cemaden)','--s1'],[359,'alerta (Cemaden)','--s2'],[448,'transbordamento (Cemaden)','--s3']]:[[237,'pico de dez/2022','--s2']]});
    origem(document.getElementById('gorigem'),lo);
    usinas(au);
    aguaChegando(ar);
    alertasDC();
    tabela(res);
    chuvaTab(res);
    const ult=res.map(r=>r.ultima_leitura).filter(Boolean).sort().pop();
    const atraso=ult?(Date.now()-new Date(ult))/60000:Infinity;
    dot.className='dot'+(atraso>180?' stale':'');
    st.textContent=`Leitura mais recente da ANA: ${hora(ult)}`+(atraso>180?' — a ANA está sem dados novos há mais de 3 horas.':'')+` · Página atualizada às ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
  }catch(e){
    dot.className='dot stale';st.innerHTML='<span class="erro">Não foi possível carregar os dados agora.</span> Tentando de novo em 5 minutos.';
  }
}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(carregar,400);});
document.querySelectorAll('details.mais').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)carregar();}));
carregar();setInterval(carregar,5*60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)carregar();});
