/* Aba Histórico: cartões dos eventos, gráficos e atlas. Usa DADOS_HIST (historico-dados.js). */
const D=DADOS_HIST;
const ST=[['41195050','--s1','Rio Acima'],['41200430','--s2','Raposos'],['41210001','--s3','Caeté'],['CEMSAB','--s4','Rio Sabará']];
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const fmt=(v,dg=0)=>v==null?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:dg,maximumFractionDigits:dg});
const NS='http://www.w3.org/2000/svg';
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
const circ=['①','②','③','④'];
function drawEvent(ev,host){
  const W=1100,H=436,L=62,R=100,T=14,LH=200,RH=40,GAP=14;
  const t0=new Date(ev.ini.replace(' ','T')).getTime(), n=ev.n, x=i=>L+i*(W-L-R)/(n-1);
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Nível dos rios e chuva por hora em '+ev.titulo});
  let mx=600; ST.forEach(([c])=>ev.series[c].nivel.forEach(v=>{if(v>mx)mx=v;})); mx=Math.ceil(mx/200)*200;
  const y=v=>T+LH-v/mx*LH;
  for(let g=0;g<=mx;g+=200){el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:css('--grid')},svg);const tx=el('text',{x:L-6,y:y(g)+4,'text-anchor':'end'},svg);tx.textContent=fmt(g/100,0)+' m';}
  // day ticks
  for(let i=0;i<n;i+=24){const dt=new Date(t0+i*36e5);el('line',{x1:x(i),x2:x(i),y1:T,y2:H-8,stroke:css('--grid')},svg);const tx=el('text',{x:x(i)+3,y:H-2},svg);tx.textContent=dt.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});}
  el('line',{x1:L,x2:W-R,y1:y(565),y2:y(565),stroke:css('--quota'),'stroke-width':1.5,'stroke-dasharray':'4 3'},svg);
  const labs=[];
  ST.forEach(([c,col,nm])=>{const v=ev.series[c].nivel;let d='',pen=false;v.forEach((a,i)=>{if(a==null){pen=false;return;}d+=(pen?'L':'M')+x(i).toFixed(1)+','+y(a).toFixed(1);pen=true;});
    el('path',{d,fill:'none',stroke:css(col),'stroke-width':2,'stroke-linejoin':'round'},svg);
    let li=v.length-1;while(li>0&&v[li]==null)li--; if(v[li]!=null) labs.push([y(v[li])+4,nm]);});
  labs.sort((a,b)=>a[0]-b[0]); for(let k=1;k<labs.length;k++) if(labs[k][0]-labs[k-1][0]<13) labs[k][0]=labs[k-1][0]+13;
  labs.forEach(([yy,nm])=>{const tx=el('text',{x:W-R+6,y:yy,class:'lab'},svg);tx.textContent=nm;});
  // rain strips
  const rmax=Math.max(10,...ST.flatMap(([c])=>ev.series[c].chuva.map(v=>v||0)),...ev.cem.chuva.map(v=>v||0));
  [['41195050','--s1','Chuva Rio Acima'],['41200430','--s2','Chuva Raposos'],['41210001','--s3','Chuva Caeté']].forEach(([c,col,nm],k)=>{
    const top=T+LH+GAP+k*(RH+8), base=top+RH;
    el('line',{x1:L,x2:W-R,y1:base,y2:base,stroke:css('--line')},svg);
    const tx=el('text',{x:W-R+6,y:top+RH/2+4,class:'lab'},svg);tx.textContent=nm;
    const tot=ev.series[c].chuva.reduce((s,v)=>s+(v||0),0);
    if(tot<5){const nd=el('text',{x:(L+W-R)/2,y:top+RH/2+4,'text-anchor':'middle'},svg);nd.textContent='pluviômetro sem registro neste período';}
    ev.series[c].chuva.forEach((v,i)=>{if(!v)return;const h=Math.max(1,v/rmax*RH);el('rect',{x:x(i)-1.6,y:base-h,width:3.2,height:h,rx:1,fill:css(col)},svg);});
    if(k==0){const t2=el('text',{x:L-6,y:top+8,'text-anchor':'end'},svg);t2.textContent=fmt(rmax,0)+' mm/h';}
  });
  // Sabará hourly rain from Cemaden
  {const top=T+LH+GAP+3*(RH+8), base=top+RH; el('line',{x1:L,x2:W-R,y1:base,y2:base,stroke:css('--line')},svg);
   const tx=el('text',{x:W-R+6,y:top+RH/2-2,class:'lab'},svg);tx.textContent='Chuva Sabará';const tx2=el('text',{x:W-R+6,y:top+RH/2+11},svg);tx2.textContent='Cemaden';
   const nm=el('text',{x:L+4,y:top+9},svg);nm.textContent='Pluviômetro '+ev.cem.nome;
   const tot=ev.cem.chuva.reduce((s,v)=>s+(v||0),0);
   if(tot<5){const nd=el('text',{x:(L+W-R)/2,y:top+RH/2+4,'text-anchor':'middle'},svg);nd.textContent='pluviômetro sem registro neste período';}
   ev.cem.chuva.forEach((v,i)=>{if(!v)return;const h=Math.max(1,Math.min(RH,v/rmax*RH));el('rect',{x:x(i)-1.6,y:base-h,width:3.2,height:h,rx:1,fill:css('--sab')},svg);});}
  // observation markers
  ev.obs.forEach(([ts,txt],k)=>{const i=(new Date(ts.replace(' ','T')).getTime()-t0)/36e5; if(i<0||i>n)return;
    el('line',{x1:x(i),x2:x(i),y1:T,y2:T+LH,stroke:css('--mark'),'stroke-width':1.2,'stroke-dasharray':'2 3'},svg);
    const b=el('text',{x:x(i),y:T+10,'text-anchor':'middle',class:'lab','font-size':14},svg);b.textContent=circ[k];});
  // hover
  const hl=el('line',{x1:0,x2:0,y1:T,y2:H-30,stroke:css('--muted'),'stroke-width':1,visibility:'hidden'},svg);
  const ov=el('rect',{x:L,y:T,width:W-L-R,height:H-T-10,fill:'transparent'},svg);
  const tip=document.createElement('div');tip.className='tip';
  ov.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect();const sx=(e.clientX-r.left)/r.width*W;const i=Math.max(0,Math.min(n-1,Math.round((sx-L)/(W-L-R)*(n-1))));
    hl.setAttribute('x1',x(i));hl.setAttribute('x2',x(i));hl.setAttribute('visibility','visible');
    const dt=new Date(t0+i*36e5);
    tip.innerHTML=`<div class="t">${dt.toLocaleDateString('pt-BR')} ${String(dt.getHours()).padStart(2,'0')}h</div>`+ST.map(([c,col,nm])=>`<div><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:var(${col});margin-right:5px"></i>${nm}: <span>${ev.series[c].nivel[i]==null?'—':fmt(ev.series[c].nivel[i]/100,2)+' m'}</span>${c==='CEMSAB'?'':` · chuva <span>${fmt(ev.series[c].chuva[i],1)} mm</span>`}</div>`).join('');
    tip.style.display='block';const box=host.getBoundingClientRect();let lx=e.clientX-box.left+14;if(lx>box.width-260)lx-=280;tip.style.left=lx+'px';tip.style.top=(e.clientY-box.top+10)+'px';});
  ov.addEventListener('pointerleave',()=>{tip.style.display='none';hl.setAttribute('visibility','hidden');});
  host.appendChild(svg);host.appendChild(tip);
}
function render(){
  const box=document.getElementById('events');box.innerHTML='';
  for(const ev of D.events){const c=document.createElement('section');c.className='card';
    c.innerHTML=`<div class="head"><h2>${ev.titulo}</h2><span class="chip">${ev.rio}</span></div><p class="muted">${ev.resumo}</p><div class="chart"></div><ol class="obs">${ev.obs.map(([t,s],k)=>`<li><b>${t.slice(8,10)}/${t.slice(5,7)} ${t.slice(11,16)}</b> ${s}</li>`).join('')}</ol>`;
    box.appendChild(c);drawEvent(ev,c.querySelector('.chart'));}
  // 2011
  const e=D.ev2011, c=document.getElementById('c2011');
  c.innerHTML=`<div class="head"><h2>Dezembro de 2011</h2><span class="chip">Rio das Velhas e Rio Sabará · só dados diários</span></div><p class="muted">Chuva diária em Sabará e em Caeté e nível diário do Rio das Velhas em Honório Bicalho (Nova Lima). A enchente filmada foi no dia 19, depois de 5 dias seguidos de chuva forte (106 mm no dia 18 em Sabará).</p><div class="chart"></div>`;
  const W=1100,H=230,L=62,R=100,T=14,n=e.dias.length,bw=(W-L-R)/n,x=i=>L+i*bw+bw/2;
  const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Chuva diária e nível em dezembro de 2011'});
  const ch=170, y=v=>T+ch-v/120*ch, yc=v=>T+ch-v/500*ch;
  [0,40,80,120].forEach(g=>{el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:css('--grid')},svg);const t=el('text',{x:L-6,y:y(g)+4,'text-anchor':'end'},svg);t.textContent=g+' mm';});
  e.dias.forEach((d,i)=>{[[e.chuva_sabara[i],'--s1',-1],[e.chuva_caete[i],'--s3',1]].forEach(([v,col,s])=>{if(!v)return;const h=v/120*ch;el('rect',{x:x(i)+(s<0?-bw*0.38:2),y:T+ch-h,width:bw*0.36,height:h,rx:2,fill:css(col)},svg);});
    if(i%2==0){const t=el('text',{x:x(i),y:H-22,'text-anchor':'middle'},svg);t.textContent=d.slice(8,10)+'/12';}});
  let p='';e.cota_honorio.forEach((v,i)=>{if(v!=null)p+=(p?'L':'M')+x(i)+','+yc(v);});el('path',{d:p,fill:'none',stroke:css('--s2'),'stroke-width':2},svg);
  const li=e.cota_honorio.length-1;const tl=el('text',{x:W-R+6,y:yc(e.cota_honorio[li]||0)+4,class:'lab'},svg);tl.textContent='Honório Bicalho';
  const i19=e.dias.indexOf('2011-12-19');el('line',{x1:x(i19),x2:x(i19),y1:T,y2:T+ch,stroke:css('--mark'),'stroke-dasharray':'2 3'},svg);const m=el('text',{x:x(i19),y:T+10,'text-anchor':'middle',class:'lab','font-size':14},svg);m.textContent='①';
  const lg=el('text',{x:L,y:H-4},svg);lg.textContent='Barras: chuva diária em Sabará (azul) e em Caeté (verde). Linha: nível diário em Honório Bicalho (escala 0–5 m).';
  c.querySelector('.chart').appendChild(svg);
  c.insertAdjacentHTML('beforeend',`<ol class="obs"><li><b>19/12</b> Enchente registrada em vídeo (YouTube). Honório Bicalho chegou a 4,43 m no dia 16 e 4,23 m no dia 19.</li></ol>`);

  // cheias antigas (1995, 1997) — só dados diários
  function drawOld(id,ev,titulo,chip,resumo,marks,obs){
    const c=document.getElementById(id);
    c.innerHTML=`<div class="head"><h2>${titulo}</h2><span class="chip">${chip}</span></div><p class="muted">${resumo}</p><div class="chart"></div>`;
    const W=1100,H=250,L=62,R=130,T=14,n=ev.dias.length,bw=(W-L-R)/n,x=i=>L+i*bw+bw/2;
    const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Chuva diária e nível do Rio das Velhas: '+titulo});
    const ch=190, y=v=>T+ch-v/160*ch, yc=v=>T+ch-v/1200*ch;
    [0,40,80,120,160].forEach(g=>{el('line',{x1:L,x2:W-R,y1:y(g),y2:y(g),stroke:css('--grid')},svg);const t=el('text',{x:L-6,y:y(g)+4,'text-anchor':'end'},svg);t.textContent=g+' mm';});
    [0,4,8,12].forEach(g=>{const t=el('text',{x:W-R+6,y:yc(g*100)+4,'fill-opacity':0.7},svg);t.textContent=g+' m';});
    ev.dias.forEach((d,i)=>{[[ev.sab[i],'--s1',-1],[ev.cae[i],'--s3',1]].forEach(([v,col,s])=>{if(!v)return;const h=Math.min(v,160)/160*ch;el('rect',{x:x(i)+(s<0?-bw*0.38:2),y:T+ch-h,width:bw*0.36,height:h,rx:2,fill:css(col)},svg);});
      if(i%3==0){const t=el('text',{x:x(i),y:H-24,'text-anchor':'middle'},svg);t.textContent=d.slice(8,10)+'/'+d.slice(5,7);}});
    const ln=(arr,col,nm)=>{let p='';arr.forEach((v,i)=>{if(v!=null)p+=(p?'L':'M')+x(i)+','+yc(v);});el('path',{d:p,fill:'none',stroke:css(col),'stroke-width':2.2},svg);
      let im=0;arr.forEach((v,i)=>{if(v!=null&&v>arr[im])im=i});const t=el('text',{x:x(im)+6,y:yc(arr[im])-6,class:'lab'},svg);t.textContent=nm+' '+fmt(arr[im]/100,2)+' m';};
    ln(ev.prs,'--s4','Ponte Raul Soares');ln(ev.hb,'--s2','Honório Bicalho');
    marks.forEach(([d,lab])=>{const i=ev.dias.indexOf(d);if(i<0)return;el('line',{x1:x(i),x2:x(i),y1:T,y2:T+ch,stroke:css('--mark'),'stroke-dasharray':'2 3'},svg);const m=el('text',{x:x(i),y:T+10,'text-anchor':'middle',class:'lab','font-size':14},svg);m.textContent=lab;});
    const lg=el('text',{x:L,y:H-4},svg);lg.textContent='Barras: chuva diária em Sabará (azul) e em Caeté (verde). Linhas: nível diário do Rio das Velhas (escala à direita, 0–12 m).';
    c.querySelector('.chart').appendChild(svg);
    c.insertAdjacentHTML('beforeend',`<ol class="obs">${obs.map(([t,s])=>`<li><b>${t}</b> ${s}</li>`).join('')}</ol>`);
  }
  drawOld('c1995',D.antigas['1995'],'Dezembro de 1995','Rio das Velhas · só dados diários · sem notícia encontrada',
    'Temporal concentrado em Sabará, Caeté e Nova Lima. O Rio das Velhas subiu pouco antes de Sabará (Honório Bicalho) e muito depois (Ponte Raul Soares), sinal de que a água veio da chuva local: Rio Sabará, Arrudas e córregos. Não achamos notícias da época.',
    [['1995-12-14','①'],['1995-12-27','②']],
    [['14/12','Chuva de 155 mm em Sabará e 147 mm em Caeté, das maiores já medidas. Honório Bicalho chega a 5,37 m.'],['15/12','Ponte Raul Soares (abaixo de Sabará) chega a 10,55 m, mais do que em 2020 (10,12 m).'],['27/12','Nova subida: 91 mm em Sabará, 103 mm em Caeté no dia 26; Ponte Raul Soares em 9,19 m.']]);
  drawOld('c1997',D.antigas['1997'],'Janeiro de 1997','Rio das Velhas · só dados diários',
    'A "pior enchente" de Sabará até 2020, segundo os moradores. Quatro dias seguidos de chuva forte em toda a bacia; o rio ficou três dias no alto.',
    [['1997-01-03','①'],['1997-01-05','②']],
    [['02 a 06/01','Mais de 300 mm em cinco dias em vários postos: Caeté 339 mm (118 mm no dia 4), Santa Bárbara 336 mm, Sabará 115 mm.'],['03/01','Honório Bicalho passa de 3,62 m para 5,79 m em um dia.'],['05/01','Pico: Honório Bicalho 5,82 m e Ponte Raul Soares 9,57 m. O rio só começa a baixar no dia 6.']]);
  // ranking das cheias
  {const c=document.getElementById('crank'),rk=D.ranking;
   c.innerHTML=`<div class="head"><h2>As maiores cheias do Rio das Velhas desde 1990</h2><span class="chip">Pico na régua da ANA</span></div><p class="muted">Ponte Raul Soares (Lagoa Santa) fica abaixo de Sabará e soma a água do Rio Sabará e do Arrudas. Honório Bicalho (Nova Lima) fica acima. As réguas antigas eram lidas só às 7h e às 17h, então o pico real pode ter sido maior.</p><div class="chart"></div>`;
   const W=1320,rowH=34,L=110,R=560,H=rk.length*rowH+30,mx=1300,xs=v=>L+v/mx*(W-L-R);
   const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Ranking das maiores cheias'});
   [0,400,800,1200].forEach(g=>{el('line',{x1:xs(g),x2:xs(g),y1:0,y2:H-24,stroke:css('--grid')},svg);const t=el('text',{x:xs(g),y:H-8,'text-anchor':'middle'},svg);t.textContent=(g/100)+' m';});
   rk.forEach((r,i)=>{const y0=i*rowH+4;const t=el('text',{x:L-8,y:y0+16,'text-anchor':'end',class:'lab'},svg);t.textContent=r.ev;
     el('rect',{x:L,y:y0+2,width:xs(r.prs)-L,height:13,rx:2,fill:css('--s4')},svg);
     if(r.hb)el('rect',{x:L,y:y0+17,width:xs(r.hb)-L,height:9,rx:2,fill:css('--s2')},svg);
     const v=el('text',{x:xs(r.prs)+6,y:y0+14},svg);v.textContent=fmt(r.prs/100,2)+' m';
     const s=el('text',{x:W-R+70,y:y0+18,'fill-opacity':0.8},svg);s.textContent=r.sab;});
   c.querySelector('.chart').appendChild(svg);
   c.insertAdjacentHTML('beforeend',`<p class="note">Barra amarela: Ponte Raul Soares. Barra laranja: Honório Bicalho. Jan/2003 e Dez/1995 não aparecem nas notícias, mas foram confirmadas por relatos de moradores: em 2003 o Rio Sabará invadiu as ruas das Laranjeiras e José Brochado Gomes de madrugada; em 1995 a água subiu e baixou no mesmo dia na Paciência.</p>`);}
  // tables
  const dk=['Chuva no dia (mm)','Chuva 3 dias (mm)','Chuva 7 dias (mm)','Chuva 30 dias (mm)','Chuva no mês até a data (mm)'];
  document.getElementById('tday').innerHTML='<thead><tr><th>Evento</th><th>Pluviômetro</th>'+dk.map(k=>`<th class="n">${k.replace(' (mm)','')}</th>`).join('')+'</tr></thead><tbody>'+D.daily.filter(r=>r['Pluviômetro']!=='Nova Lima (Morro Velho)').map(r=>`<tr><td>${r.Evento}</td><td>${r['Pluviômetro']}</td>`+dk.map(k=>`<td class="n">${fmt(r[k],0)}</td>`).join('')+'</tr>').join('')+'</tbody>';
  const ok=D.cemtab.filter(r=>r.ok);
  document.getElementById('tcem').innerHTML='<thead><tr><th>Momento</th><th>Município</th><th>Pluviômetro</th><th class="n">1 h</th><th class="n">6 h</th><th class="n">24 h</th><th class="n">72 h</th></tr></thead><tbody>'+ok.map((r,i)=>`<tr${i&&ok[i-1].momento!==r.momento?' style="border-top:2px solid var(--line)"':''}><td>${i&&ok[i-1].momento===r.momento?'':r.momento}</td><td>${r.municipio}</td><td>${r.estacao}</td>`+['h1','h6','h24','h72'].map(k=>`<td class="n">${fmt(r[k],0)}</td>`).join('')+'</tr>').join('')+'</tbody>';
  const sk=[['nivel_no_momento_cm','Nível no momento (m)',v=>fmt(v/100,2)],['pico_cm','Pico (m)',v=>fmt(v/100,2)],['hora_pico','Hora do pico',v=>v?v.slice(8,10)+'/'+v.slice(5,7)+' '+v.slice(11,16):'—'],['chuva_6h','Chuva 6 h',v=>fmt(v,0)],['chuva_24h','24 h',v=>fmt(v,0)],['chuva_72h','72 h',v=>fmt(v,0)],['chuva_7d','7 dias',v=>fmt(v,0)],['chuva_15d','15 dias',v=>fmt(v,0)]];
  document.getElementById('tsig').innerHTML='<thead><tr><th>Evento</th><th>Estação</th>'+sk.map(([k,t])=>`<th class="n">${t}</th>`).join('')+'</tr></thead><tbody>'+D.sig.map(r=>`<tr><td>${r.evento}</td><td>${r.estacao.replace(/ \(.*/,'')}</td>`+sk.map(([k,t,f])=>`<td class="n">${r[k]==null?'—':f(r[k])}</td>`).join('')+'</tr>').join('')+'</tbody>';
}
const SD=DADOS_SD, VEC=DADOS_VEC;
let smap=null;
function drawStations(){
  const kind=s=>s.cod==='REGUA'?'--quota':(s.sit.startsWith('Autom')&&s.tipo.startsWith('Nível'))?'--s2':s.tipo==='Pluviômetro'?'--s1':'--muted';
  document.getElementById('tst').innerHTML='<thead><tr><th>Estação</th><th>Código</th><th>O que mede</th><th>Quem opera</th><th>Endereço aproximado</th><th>Situação</th></tr></thead><tbody>'+SD.st.map(s=>`<tr><td>${s.nome}</td><td>${s.cod==='REGUA'?'—':s.cod}</td><td>${s.mede}</td><td>${s.op}</td><td style="white-space:normal">${s.end}</td><td>${s.sit}</td></tr>`).join('')+'</tbody>';
  if(typeof L==='undefined') return;
  if(smap){smap.remove();}
  smap=L.map('smap',{preferCanvas:true,zoomSnap:.5}); smap.fitBounds(SD.st.map(s=>[s.la,s.lo]),{padding:[20,20]});
  smap.attributionControl.setPrefix('').addAttribution('© OpenStreetMap · ANA/SNIRH');
  document.getElementById('smap').style.background=css('--bg');
  for(const [n,g] of VEC.s) L.polyline(g,{color:css('--line'),weight:1.5,interactive:false}).addTo(smap);
  for(const [n,g] of VEC.w) L.polyline(g,{color:css('--s1'),weight:/Velhas|Sabará/.test(n)?3:1.2,opacity:.8}).bindTooltip(n||'curso d’água',{sticky:true}).addTo(smap);
  for(const s of SD.st) L.circleMarker([s.la,s.lo],{radius:7,color:css('--panel'),weight:2,fillColor:css(kind(s)),fillOpacity:1}).bindPopup(`<b>${s.nome}</b><br>${s.mede}<br>${s.end}<br><i>${s.sit}</i>`).bindTooltip(s.nome).addTo(smap);
  for(const p of SD.pts) L.marker([p.la,p.lo],{icon:L.divIcon({className:'',html:`<div style="width:9px;height:9px;background:${css('--fg')};transform:rotate(45deg)"></div>`,iconSize:[9,9]})}).bindTooltip(p.n,{direction:'right'}).addTo(smap);
}
render(); drawStations();
document.getElementById('bCentro').onclick=()=>smap&&smap.setView([-19.8925,-43.811],16);
document.getElementById('bBacia').onclick=()=>smap&&smap.fitBounds(SD.st.map(s=>[s.la,s.lo]),{padding:[20,20]});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{render();drawStations();});
new MutationObserver(()=>{render();drawStations();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
