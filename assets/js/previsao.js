const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const hojeStr=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
const amanhaStr=()=>new Date(Date.now()+24*3600e3).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
const horaAgora=()=>+new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo',hour:'numeric',hour12:false})%24;
const API_SB=URL_API,KEY_SB=KEY;
const sbGet=async p=>{const r=await fetch(API_SB+p,{headers:{apikey:KEY_SB}});if(!r.ok)throw new Error(r.status);return r.json();};
const SEVI={'Perigo Potencial':['--s1','amarelo'],'Perigo':['--s2','laranja'],'Grande Perigo':['--s3','vermelho']};
const PER={manha:'manhã',tarde:'tarde',noite:'noite',dia:''};
const FIM={manha:12,tarde:18,noite:24};
const hBR=t=>new Date(t).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const esc=t=>String(t??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const CID=['Sabará','Caeté','Raposos','Nova Lima','Rio Acima','Itabirito'];
let prev=[],sel='Sabará';try{const v=localStorage.getItem('cidPrevI');if(CID.includes(v))sel=v;}catch(e){}
// Ícone a partir do texto do próprio INMET, para nunca contradizer a previsão oficial
const EMO=r=>{r=(r||'').toLowerCase();return /trovoad/.test(r)?'⛈️':/isolad/.test(r)&&/chuv|pancad/.test(r)?'🌦️':/chuv|pancad|garoa/.test(r)?'🌧️':/encoberto|nublado/.test(r)?'☁️':/muitas nuvens/.test(r)?'🌥️':/poucas nuvens|parcialmente|sol entre/.test(r)?'⛅':/claro|sol|limpo/.test(r)?'☀️':'🌤️';};
const futuros=cid=>{const hoje=hojeStr(),h=horaAgora();return prev.filter(x=>x.cidade===cid&&x.dia>=hoje&&!(x.dia===hoje&&FIM[x.periodo]&&h>=FIM[x.periodo]));};
const nomeP=x=>{const hoje=hojeStr(),am=amanhaStr(),d=new Date(x.dia+'T12:00:00-03:00');
  const n=x.dia===hoje?'Hoje':x.dia===am?'Amanhã':DIAS[d.getUTCDay()][0].toUpperCase()+DIAS[d.getUTCDay()].slice(1)+` <small>${x.dia.slice(8,10)}/${x.dia.slice(5,7)}</small>`;
  return n+(PER[x.periodo]?' · '+PER[x.periodo]:'');};
function linhas(L){
  return L.map(x=>`<div class="l"><span class="d">${nomeP(x)}</span><span class="r"><span class="e" aria-hidden="true">${EMO(x.resumo)}</span>${esc(x.resumo)}</span><span class="tp">${x.temp_max??'—'}° / ${x.temp_min??'—'}°</span></div>`).join('')||'<p class="muted" style="margin:0">Previsão indisponível no momento.</p>';
}
function chuva24(){
  if(!dados)return '';const k=CIDADES.findIndex(c=>c[0]===sel);if(k<0||!dados[k])return '';
  const hj=hojeStr(),ha=horaAgora();const s=horas(dados[k]).filter(h=>(h.dia===hj&&h.h>=ha)||h.dia>hj).slice(0,24).reduce((a,h)=>a+h.p,0);
  return `<br>Chuva nas próximas 24 h: <b style="display:inline;font-size:inherit">${faixa(s)}</b> <small>(estimativa Open-Meteo)</small>`;
}
function bacia(){
  const c=document.getElementById('chips');
  if(!c.childElementCount)CID.forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{sel=n;try{localStorage.setItem('cidPrevI',n)}catch(e){}bacia();if(dados)cidadeMM();};c.appendChild(b);});
  c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===sel));
  document.getElementById('cidI').textContent=sel;
  const L=futuros(sel),a=L[0];
  document.getElementById('agoraI').innerHTML=a?`<span class="ic" aria-hidden="true">${EMO(a.resumo)}</span><span class="t">${a.temp_max??'—'}°<small>máx</small></span>
    <span class="d"><b>${nomeP(a)}: ${esc(a.resumo)}</b>Máxima ${a.temp_max??'—'}°, mínima ${a.temp_min??'—'}°${a.int_vento?' · ventos '+esc(a.int_vento.toLowerCase()):''}${chuva24()}</span>`:'';
  document.getElementById('prevB').innerHTML=linhas(L.slice(1));
}
async function inmet(){
  const A=document.getElementById('avisosI'),st=document.getElementById('stxt'),dot=document.getElementById('dot');
  try{
    const [av,pv]=await Promise.all([sbGet('inmet_avisos_ativos?select=*'),sbGet('inmet_previsao?select=cidade,dia,periodo,ordem,resumo,temp_max,temp_min,int_vento,atualizado_em&order=dia.asc,ordem.asc')]);
    prev=pv;
    const ag=Date.now(),RK={'Grande Perigo':3,'Perigo':2,'Perigo Potencial':1};
    const ativos=av.filter(a=>new Date(a.inicio)<=ag),um=(ativos.length?ativos:av).slice().sort((x,y)=>(RK[y.severidade]||0)-(RK[x.severidade]||0)||new Date(x.inicio)-new Date(y.inicio)).slice(0,1);
    A.innerHTML=um.length?um.map(a=>{const [c,n]=SEVI[a.severidade]||['--s1',''];
      return `<div class="avI" style="--c:${css(c)}"><b class="t">Alerta de ${esc((a.evento||'').toLowerCase())}${n?' ('+n+')':''} · ${esc(a.severidade)}</b>
      <span>${esc(a.riscos)}</span>${a.instrucoes?`<small>${esc(a.instrucoes)}</small>`:''}<small>${new Date(a.inicio)>ag?'Começa em '+hBR(a.inicio)+' e vale até ':'Válido até '}${hBR(a.fim)}</small></div>`;}).join('')
      :'<p style="margin:0"><b>Nenhum alerta do INMET para Sabará agora.</b></p>';
        bacia();
    const u=pv.map(x=>x.atualizado_em).filter(Boolean).sort().at(-1);
    dot.className='dot';st.textContent='Previsão do INMET'+(u?' coletada às '+new Date(u).toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'}):'')+' · atualiza a cada 30 minutos';
  }catch(e){dot.className='dot stale';st.innerHTML='<span class="erro">Não foi possível carregar a previsão agora.</span> Tentando de novo em alguns minutos.';
    A.innerHTML='<p class="muted" style="margin:0">Consulte direto no <a href="https://alertas2.inmet.gov.br/">site de alertas do INMET</a>.</p>';}
}
inmet();setInterval(inmet,15*60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){inmet();if(dados)carregarMM();}});
// Chuva em milímetros (Open-Meteo): o INMET não informa a quantidade prevista
const fmt=(v,d=0)=>v==null||isNaN(v)?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const faixa=v=>v==null||isNaN(v)?'—':v<1?'menos de 1 mm':v<5?'até 5 mm':v<15?'5 a 15 mm':v<30?'15 a 30 mm':v<60?'30 a 60 mm':v<100?'60 a 100 mm':'mais de 100 mm';
const fx=v=>v==null||isNaN(v)?'—':v<1?'&lt;1':v<5?'até 5':v<15?'5–15':v<30?'15–30':v<60?'30–60':v<100?'60–100':'&gt;100';
const CIDADES=[['Sabará',-19.886,-43.807],['Caeté',-19.880,-43.669],['Raposos',-19.966,-43.804],['Nova Lima',-19.985,-43.847],['Rio Acima',-20.088,-43.788],['Itabirito',-20.253,-43.801]];
let dados=null;
async function carregarMM(){
  try{
    const u='https://api.open-meteo.com/v1/forecast?latitude='+CIDADES.map(c=>c[1]).join(',')+'&longitude='+CIDADES.map(c=>c[2]).join(',')+
      '&hourly=precipitation,precipitation_probability&daily=precipitation_sum,precipitation_probability_max&forecast_days=8&timezone=America%2FSao_Paulo';
    const r=await fetch(u);if(!r.ok)throw new Error(r.status);let j=await r.json();if(!Array.isArray(j))j=[j];dados=j;
    resumoMM();cidadeMM();bacia();
  }catch(e){document.getElementById('resumo').innerHTML='<tbody><tr><td class="muted">Não foi possível carregar a chuva em milímetros agora. Tentando de novo em alguns minutos.</td></tr></tbody>';}
}
function horas(d){return d.hourly.time.map((t,i)=>({t,dia:t.slice(0,10),h:+t.slice(11,13),p:d.hourly.precipitation[i]||0,pr:d.hourly.precipitation_probability?.[i]??0}));}
function resumoMM(){
  const hj=hojeStr(),am=amanhaStr(),ha=horaAgora();
  const linhas=dados.map((d,k)=>{const hs=horas(d);
    const fut=hs.filter(h=>(h.dia===hj&&h.h>=ha)||h.dia>hj);
    const s24=fut.slice(0,24).reduce((a,h)=>a+h.p,0);
    let m6=0;for(let i=0;i<Math.min(48,fut.length);i++)m6=Math.max(m6,fut.slice(i,i+6).reduce((a,h)=>a+h.p,0));
    const di=d.daily;const ia=di.time.indexOf(am);const s7=di.precipitation_sum.slice(0,7).reduce((a,v)=>a+(v||0),0);
    return {nome:CIDADES[k][0],s24,m6,am:ia>=0?di.precipitation_sum[ia]:null,s7,s48:fut.slice(0,48).reduce((a,h)=>a+h.p,0)};});
  document.getElementById('resumo').innerHTML='<thead><tr><th>Cidade</th><th class="n">Próx. 24 h</th><th class="n">Amanhã</th><th class="n">Maior em 6 h</th><th class="n">7 dias</th></tr></thead><tbody>'+
    linhas.map(l=>`<tr><td><b>${l.nome}</b></td><td class="n"><b>${fx(l.s24)}</b></td><td class="n">${fx(l.am)}</td><td class="n">${fx(l.m6)}</td><td class="n">${fx(l.s7)}</td></tr>`).join('')+'</tbody>';
  const cae=linhas.find(l=>l.nome==='Caeté'),cima=linhas.filter(l=>['Raposos','Nova Lima','Rio Acima','Itabirito'].includes(l.nome));
  const m48=cima.reduce((a,l)=>a+l.s48,0)/cima.length;
  let n=0,t=[];
  if(cae.m6>=60){n=2;t.push(`Previsão de ${faixa(cae.m6)} em 6 horas em Caeté. Nas cheias passadas, chuva assim na cabeceira fez o Rio Sabará subir muito.`);}
  else if(cae.m6>=30){n=1;t.push(`Previsão de ${faixa(cae.m6)} em 6 horas em Caeté. Chuva assim já fez o Rio Sabará subir bastante.`);}
  if(m48>=120){n=Math.max(n,1);t.push(`Previsão de ${faixa(m48)} em 48 h rio acima (média de Raposos, Nova Lima, Rio Acima e Itabirito): o Rio das Velhas pode subir nos próximos dias.`);}
  if(!t.length)t.push('Sem chuva forte prevista em milímetros para Caeté e rio acima nas próximas 48 horas.');
  t.push('É estimativa: acompanhe os alertas oficiais.');
  const p=document.createElement('p');p.className='prevbox';p.style.setProperty('--c',css(['--s0','--s1','--s2'][n]));p.textContent=t.join(' ');
  const b=document.getElementById('sinal');b.innerHTML='';b.appendChild(p);
}
function cidadeMM(){
  const k=Math.max(0,CIDADES.findIndex(c=>c[0]===sel)),d=dados[k];
  document.getElementById('cidT').textContent=CIDADES[k][0];
  const di=d.daily,hs=horas(d),hj=hojeStr(),am=amanhaStr(),ha=horaAgora();
  const cel=h=>`<div class="hr${h.p>=1?' mm':''}" title="${h.h}h: ${h.pr}% de chance, ${fmt(h.p,1)} mm"><span class="h">${h.h}h</span><span class="pb"><i style="height:${Math.max(0,h.pr)}%"></i></span><span class="pc">${h.pr}%</span><span class="mmv">${h.p>=0.1?fmt(h.p,1):''}</span></div>`;
  const H=hs.filter(h=>h.dia===hj&&h.h>=ha);
  document.getElementById('hoje').innerHTML=H.length?H.map(cel).join(''):'<p class="muted">O dia de hoje já terminou.</p>';
  document.getElementById('amanha').innerHTML=hs.filter(h=>h.dia===am).map(cel).join('');
  document.getElementById('dias').innerHTML=di.time.slice(0,8).map((t,i)=>{const dt=new Date(t+'T12:00:00-03:00');
    const nome=i===0?'Hoje':i===1?'Amanhã':DIAS[dt.getUTCDay()].replace(/^./,c=>c.toUpperCase());
    return `<div class="dia"><span class="n">${nome}<small>${t.slice(8,10)}/${t.slice(5,7)}</small></span><span class="ch">${faixa(di.precipitation_sum[i])}<small>${fmt(di.precipitation_probability_max[i])}% de chance</small></span></div>`;}).join('');
}
carregarMM();setInterval(carregarMM,30*60e3);
