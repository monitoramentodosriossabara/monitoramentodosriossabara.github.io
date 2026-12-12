/* Aba Mapa: simulador de manchas de inundação, ruas, pontos de encontro e relatos.
   Usa DADOS_MAPA (mapa-dados.js), GEO_MAPA (mapa-geo.js) e RELATOS (relatos.js). */
(()=>{
const D=DADOS_MAPA;
const GEO=GEO_MAPA, EVTS=[{"d": "16/12/2025", "t": "Deslizamento", "n": "Muro de arrimo cai sobre casa na Rua Zilda Caldeira de Oliveira, 266 (Morro São Francisco). 5 atingidos; morte de um menino de 5 anos.", "la": -19.89061, "lo": -43.81532}, {"d": "23/01/2026", "t": "Deslizamento", "n": "Muro de arrimo desaba no Morro São Francisco, mesmo bairro de dez/2025. Sem feridos.", "la": -19.8885, "lo": -43.815}, {"d": "23/01/2026", "t": "Deslizamento", "n": "Deslizamento em Nossa Senhora de Fátima; família retirada (local aproximado).", "la": -19.87, "lo": -43.8639}, {"d": "08/01/2022", "t": "Deslizamento", "n": "Barranco cai sobre casas no General Carneiro; 3 famílias perdem tudo (local aproximado).", "la": -19.8844, "lo": -43.8539}, {"d": "08/01/2022", "t": "Deslizamento", "n": "Rua cede na Vila Rica (local aproximado).", "la": -19.8891, "lo": -43.8498}, {"d": "27/12/2024", "t": "Deslizamento", "n": "Muro de 10 m cai sobre casa na Vila São José; 2 famílias desalojadas (local aproximado).", "la": -19.8792, "lo": -43.849}, {"d": "27/12/2013", "t": "Deslizamento", "n": "Risco de deslizamento na Rua Juriti (Adelmolândia): família de 8 pessoas retirada (local aproximado).", "la": -19.9057, "lo": -43.8126}, {"d": "09/03/2026", "t": "Enxurrada", "n": "Jovem de 24 anos arrastado para a galeria pluvial do General Carneiro (Itacolomi); UBS alagada (local aproximado).", "la": -19.878, "lo": -43.8523}];
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const hex=c=>{const m=c.replace('#','');return [0,2,4].map(i=>parseInt(m.slice(i,i+2),16));};
const SGB={"type":"FeatureCollection","features":[{"type":"Feature","properties":{"rio":"Rio Sabará (sede)","grau":"Alto","edif":142,"pess":710,"data":"2012-09-20"},"geometry":{"type":"Polygon","coordinates":[[[-43.79378,-19.88226],[-43.7942,-19.88256],[-43.79497,-19.88257],[-43.79512,-19.88254],[-43.79605,-19.88202],[-43.79846,-19.88252],[-43.79841,-19.8834],[-43.79824,-19.88412],[-43.79793,-19.88498],[-43.79795,-19.88587],[-43.79841,-19.88631],[-43.79989,-19.88689],[-43.80051,-19.88705],[-43.80182,-19.88709],[-43.80255,-19.88732],[-43.80397,-19.88925],[-43.80468,-19.89001],[-43.80529,-19.89046],[-43.80581,-19.89145],[-43.80618,-19.89319],[-43.80639,-19.89336],[-43.80767,-19.89276],[-43.80812,-19.89277],[-43.80843,-19.89267],[-43.80897,-19.89285],[-43.80954,-19.89343],[-43.8101,-19.89417],[-43.81053,-19.89443],[-43.81163,-19.89428],[-43.81218,-19.8941],[-43.81293,-19.89405],[-43.81339,-19.89392],[-43.81362,-19.89409],[-43.81415,-19.89403],[-43.81343,-19.89357],[-43.81192,-19.89373],[-43.81152,-19.89386],[-43.81094,-19.89383],[-43.81023,-19.89357],[-43.80937,-19.89243],[-43.80893,-19.89221],[-43.80836,-19.89212],[-43.8078,-19.89221],[-43.80685,-19.89259],[-43.8067,-19.89254],[-43.80569,-19.89006],[-43.80468,-19.88915],[-43.80413,-19.88846],[-43.80401,-19.8884],[-43.803,-19.88702],[-43.80261,-19.88682],[-43.80168,-19.8866],[-43.80121,-19.88664],[-43.80035,-19.88654],[-43.80074,-19.8866],[-43.80039,-19.88656],[-43.79924,-19.88632],[-43.79885,-19.88621],[-43.79851,-19.88587],[-43.79828,-19.88542],[-43.7982,-19.88459],[-43.79854,-19.88394],[-43.79872,-19.88336],[-43.79872,-19.88276],[-43.79853,-19.88233],[-43.79823,-19.88216],[-43.79625,-19.88186],[-43.79594,-19.88189],[-43.79499,-19.88241],[-43.79411,-19.88234],[-43.79391,-19.88215],[-43.79403,-19.88141],[-43.79391,-19.88141],[-43.79378,-19.88226]]]}},{"type":"Feature","properties":{"rio":"Rio das Velhas","grau":"Alto","edif":320,"pess":1600,"data":"2012-09-20"},"geometry":{"type":"Polygon","coordinates":[[[-43.81887,-19.89367],[-43.81707,-19.8943],[-43.81611,-19.89431],[-43.81493,-19.89403],[-43.8144,-19.89401],[-43.81362,-19.89409],[-43.81358,-19.89449],[-43.81358,-19.89562],[-43.81376,-19.89629],[-43.81404,-19.89686],[-43.8149,-19.89763],[-43.81529,-19.8982],[-43.81675,-19.89981],[-43.81731,-19.90108],[-43.81794,-19.90174],[-43.81809,-19.90218],[-43.81753,-19.90383],[-43.81748,-19.90455],[-43.81751,-19.9055],[-43.81768,-19.90595],[-43.81765,-19.90631],[-43.81709,-19.90787],[-43.81695,-19.90936],[-43.81713,-19.90958],[-43.81713,-19.90998],[-43.81729,-19.9104],[-43.81831,-19.91217],[-43.81961,-19.91316],[-43.82021,-19.91381],[-43.82055,-19.91443],[-43.82074,-19.91451],[-43.82139,-19.91556],[-43.82217,-19.91645],[-43.82235,-19.9171],[-43.82341,-19.91861],[-43.82436,-19.91978],[-43.82475,-19.91992],[-43.82514,-19.91974],[-43.82551,-19.91945],[-43.82589,-19.9187],[-43.82593,-19.91627],[-43.82634,-19.91531],[-43.8265,-19.91458],[-43.82613,-19.91391],[-43.82543,-19.91396],[-43.82472,-19.91389],[-43.82289,-19.91317],[-43.81924,-19.91097],[-43.81916,-19.91049],[-43.81926,-19.90907],[-43.81907,-19.90946],[-43.8192,-19.90202],[-43.81899,-19.90159],[-43.81803,-19.90032],[-43.81767,-19.89969],[-43.81736,-19.8994],[-43.81633,-19.89811],[-43.81599,-19.89779],[-43.81444,-19.89558],[-43.81456,-19.89516],[-43.81509,-19.89505],[-43.81573,-19.89513],[-43.81647,-19.89496],[-43.81721,-19.89508],[-43.81781,-19.89501],[-43.81842,-19.89474],[-43.81872,-19.8945],[-43.81943,-19.89423],[-43.82001,-19.89413],[-43.82163,-19.89416],[-43.82222,-19.89411],[-43.82277,-19.89404],[-43.82359,-19.89382],[-43.82491,-19.89335],[-43.82583,-19.89285],[-43.826,-19.89257],[-43.82753,-19.89206],[-43.82821,-19.8917],[-43.82943,-19.89129],[-43.83033,-19.89084],[-43.83164,-19.89039],[-43.83191,-19.89019],[-43.83287,-19.88991],[-43.83364,-19.88953],[-43.83402,-19.88921],[-43.83428,-19.88881],[-43.83424,-19.88841],[-43.8328,-19.88666],[-43.83246,-19.88602],[-43.83237,-19.88549],[-43.83297,-19.88458],[-43.8341,-19.88362],[-43.83415,-19.88347],[-43.83464,-19.8828],[-43.83489,-19.88213],[-43.83519,-19.88161],[-43.83538,-19.88075],[-43.83521,-19.8801],[-43.83482,-19.87985],[-43.83438,-19.87984],[-43.83405,-19.88016],[-43.83392,-19.88056],[-43.83432,-19.88078],[-43.83433,-19.88142],[-43.83409,-19.8822],[-43.83383,-19.88248],[-43.83301,-19.88262],[-43.83268,-19.88315],[-43.83237,-19.88347],[-43.83136,-19.88524],[-43.83132,-19.8861],[-43.83178,-19.8875],[-43.8324,-19.88842],[-43.83244,-19.8889],[-43.83223,-19.88929],[-43.83191,-19.88956],[-43.82907,-19.89014],[-43.827,-19.89082],[-43.82427,-19.89236],[-43.82346,-19.89289],[-43.82071,-19.89313],[-43.81971,-19.8933],[-43.81955,-19.8935],[-43.81887,-19.89367]]]}}]};
const [[S,W],[N,E]]=D.bounds;
const EMPTY={type:'FeatureCollection',features:[]};
const COORD=[[W,N],[E,N],[E,S],[W,S]];
const line=(a,f)=>({type:'FeatureCollection',features:a.map(([n,k,g])=>({type:'Feature',properties:f(n,k),geometry:{type:'LineString',coordinates:g.map(([la,lo])=>[lo,la])}}))});
const ruas=line(D.streets,(n,k)=>({n:n||'',maj:k?1:0}));
const aguas=line(D.waters,(n,k)=>({n,big:k?1:0}));
const relatos={type:'FeatureCollection',features:RELATOS.map(([la,lo,t,x])=>({type:'Feature',properties:{t,x},geometry:{type:'Point',coordinates:[lo,la]}}))};
const cv=document.createElement('canvas'); cv.width=D.w; cv.height=D.h; const cx=cv.getContext('2d');
const DEMT=['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'];
const map=window._riskMap=new maplibregl.Map({
  container:'map',attributionControl:false,
  style:{version:8,
    glyphs:location.origin+'/assets/fonts/{fontstack}/{range}.pbf',
    sources:{
      dem:{type:'raster-dem',tiles:DEMT,encoding:'terrarium',tileSize:256,maxzoom:15},
      dem2:{type:'raster-dem',tiles:DEMT,encoding:'terrarium',tileSize:256,maxzoom:15},
      sat:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14},
      flood:{type:'image',url:cv.toDataURL(),coordinates:COORD},
      geo:{type:'image',url:GEO.png,coordinates:COORD},
      ruas:{type:'geojson',data:ruas}, aguas:{type:'geojson',data:aguas},
      sgb:{type:'geojson',data:SGB}, relatos:{type:'geojson',data:relatos}, bairros:{type:'geojson',data:EMPTY}
    },
    layers:[
      {id:'fundo',type:'background',paint:{'background-color':tok('--map')}},
      {id:'satelite',type:'raster',source:'sat',paint:{'raster-saturation':.25,'raster-contrast':.1,'raster-fade-duration':0}},
      {id:'sombra',type:'hillshade',source:'dem2',paint:{'hillshade-exaggeration':.3,'hillshade-shadow-color':'#3b3a36','hillshade-highlight-color':'#ffffff','hillshade-accent-color':'#6b6a64'}},
      {id:'geo',type:'raster',source:'geo',layout:{visibility:'none'},paint:{'raster-opacity':.8,'raster-fade-duration':0}},
      {id:'agua-cheia',type:'raster',source:'flood',paint:{'raster-opacity':.62,'raster-fade-duration':0}},
      {id:'rio',type:'line',source:'aguas',paint:{'line-color':tok('--velhas'),'line-width':['interpolate',['linear'],['zoom'],12,['case',['==',['get','big'],1],2,1],17,['case',['==',['get','big'],1],5,2]],'line-opacity':.9}},
      {id:'rua-borda',type:'line',source:'ruas',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':tok('--street-edge'),'line-width':['interpolate',['linear'],['zoom'],13,['case',['==',['get','maj'],1],3,1.8],18,['case',['==',['get','maj'],1],12,8]]}},
      {id:'rua',type:'line',source:'ruas',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['case',['==',['get','maj'],1],tok('--major'),tok('--street')],'line-width':['interpolate',['linear'],['zoom'],13,['case',['==',['get','maj'],1],2,1],18,['case',['==',['get','maj'],1],9,5.5]]}},
      {id:'rua-nome',type:'symbol',source:'ruas',minzoom:14.5,filter:['!=',['get','n'],''],layout:{'symbol-placement':'line','text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],14.5,10,17,13],'text-max-angle':40,'symbol-spacing':250},paint:{'text-color':'#ffffff','text-halo-color':'rgba(10,25,40,.85)','text-halo-width':1.6}},
      {id:'sgb-fill',type:'fill',source:'sgb',layout:{visibility:'none'},paint:{'fill-color':'#c8352b','fill-opacity':.1}},
      {id:'sgb-line',type:'line',source:'sgb',layout:{visibility:'none'},paint:{'line-color':'#c8352b','line-width':2.5,'line-dasharray':[2,1.5]}},
      {id:'bairro-pt',type:'circle',source:'bairros',paint:{'circle-radius':['case',['==',['get','hit'],1],7,4],'circle-color':['case',['==',['get','hit'],1],tok('--hit'),tok('--muted')],'circle-stroke-color':'#fff','circle-stroke-width':1.5}},
      {id:'bairro-nome',type:'symbol',source:'bairros',filter:['==',['get','hit'],1],layout:{'text-field':['get','n'],'text-font':['Noto Sans Bold'],'text-size':12.5,'text-anchor':'left','text-offset':[0.9,0],'text-allow-overlap':true},paint:{'text-color':'#ffd9d4','text-halo-color':'rgba(120,20,15,.9)','text-halo-width':2}},
      {id:'relatos-c',type:'circle',source:'relatos',paint:{'circle-radius':8,'circle-color':'#d4ad55','circle-stroke-color':'#0c2640','circle-stroke-width':2}}
    ]},
  center:[(W+E)/2-0.012,(S+N)/2],zoom:innerWidth<600?12.6:13.3,minZoom:12,maxZoom:18,pitch:55,bearing:-12,maxPitch:80,
  maxBounds:[[W-0.03,S-0.03],[E+0.03,N+0.03]]
});
map.invalidateSize=()=>map.resize();
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'top-left');
map.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:'© OpenStreetMap · Mapzen · EOxCloudless / Copernicus Sentinel 2024 · SGB 2012'}),'bottom-right');
const EXAG=1.5;
map.on('load',()=>{ map.setTerrain({source:'dem',exaggeration:EXAG}); base(); update(); const at=document.querySelector('#map .maplibregl-ctrl-attrib'); if(at){at.classList.remove('maplibregl-compact-show');at.removeAttribute('open');} });
map.on('error',e=>console.warn('maplibre',e&&e.error&&e.error.message));

// Ocorrências (deslizamento / enxurrada)
const ocMk=[];
for(const e of EVTS){
  const w=document.createElement('div'); w.style.cssText='width:16px;height:16px;display:grid;place-items:center;cursor:pointer';
  const q=document.createElement('div'); q.style.cssText='width:12px;height:12px;background:#6b3fa0;border:2px solid #fff;transform:rotate(45deg)'; w.appendChild(q);
  const d=document.createElement('div'), b=document.createElement('b'), sp=document.createElement('span');
  b.textContent=e.t+' · '+e.d; sp.textContent=e.n; d.append(b,document.createElement('br'),sp);
  ocMk.push(new maplibregl.Marker({element:w}).setLngLat([e.lo,e.la]).setPopup(new maplibregl.Popup({offset:12}).setDOMContent(d)).addTo(map));
}
map.on('click','relatos-c',e=>{
  const f=e.features[0], d=document.createElement('div'), b=document.createElement('b'), sp=document.createElement('span');
  b.textContent=f.properties.t; sp.textContent=f.properties.x; d.append(b,document.createElement('br'),sp);
  new maplibregl.Popup({offset:10}).setLngLat(f.geometry.coordinates).setDOMContent(d).addTo(map);
});
map.on('click','sgb-fill',e=>{
  if(map.queryRenderedFeatures(e.point,{layers:['relatos-c']}).length) return;
  const p=e.features[0].properties, d=p.data.split('-').reverse().join('/'), el=document.createElement('div'), b=document.createElement('b'), sp=document.createElement('span'), sm=document.createElement('small');
  b.textContent=p.rio; sp.textContent='Área de risco '+String(p.grau).toLowerCase()+' de inundação, mapeada em campo pelo Serviço Geológico do Brasil (SGB) em '+d+'. Cerca de '+p.edif+' casas e '+p.pess+' pessoas (estimativa da época).';
  sm.textContent='Feita antes das cheias de 2020 e 2022 e só inclui áreas com casas: a água pode chegar além dela.';
  el.append(b,document.createElement('br'),sp,document.createElement('br'),sm);
  new maplibregl.Popup({offset:6}).setLngLat(e.lngLat).setDOMContent(el).addTo(map);
});
for(const l of ['relatos-c']){map.on('mouseenter',l,()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave',l,()=>map.getCanvas().style.cursor='');}

const sv=document.getElementById('sv'), ss=document.getElementById('ss');
let LVd=null, LSd=null;
function px(src){return new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=D.w;c.height=D.h;const x=c.getContext('2d');x.drawImage(i,0,0);r(x.getImageData(0,0,D.w,D.h).data);};i.src=src;});}
function update(){
  const a=+sv.value, b=+ss.value, La=a?D.levels[a-1]:0, Lb=b?D.levels[b-1]:0;
  sv.setAttribute('aria-valuetext',a?'Água mais alta: posição '+a+' de 24':'Água mais baixa: só o rio');
  ss.setAttribute('aria-valuetext',b?'Água mais alta: posição '+b+' de 10':'Água mais baixa: só o rio');
  if(LVd&&map.getSource('flood')){
    const im=cx.createImageData(D.w,D.h), o=im.data, cv1=hex(tok('--velhas')), cs1=hex(tok('--sabara'));
    for(let p=0;p<D.w*D.h;p++){const v=LVd[p*4], s=LSd[p*4]; let c=null, al=0;
      if(v===0) c=cv1; else if(v<255&&v<=a) c=cv1; else if(v===25&&a>=20){c=cv1;al=120;} else if(s<255&&s>0&&s<=b) c=cs1; else if(s===0) c=cs1;
      if(c){o[p*4]=c[0];o[p*4+1]=c[1];o[p*4+2]=c[2];o[p*4+3]=al||((v===0||s===0)?230:200);}}
    cx.putImageData(im,0,0);
    map.getSource('flood').updateImage({url:cv.toDataURL(),coordinates:COORD});
  }
  const hits=D.places.map(([n,la,lo,fv,fs])=>[n,la,lo,(fv!==null&&a&&fv<=La)||(fs!==null&&b&&fs<=Lb)]);
  if(map.getSource('bairros')) map.getSource('bairros').setData({type:'FeatureCollection',features:hits.map(([n,la,lo,h])=>({type:'Feature',properties:{n,hit:h?1:0},geometry:{type:'Point',coordinates:[lo,la]}}))});
}
// Aparência: com satélite as ruas ficam mais discretas e o texto claro
function base(){
  const sat=document.getElementById('sat').checked;
  map.setLayoutProperty('satelite','visibility',sat?'visible':'none');
  map.setPaintProperty('fundo','background-color',tok('--map'));
  map.setPaintProperty('sombra','hillshade-exaggeration',sat?.3:.55);
  map.setPaintProperty('agua-cheia','raster-opacity',sat?.62:.85);
  map.setPaintProperty('rua-borda','line-color',tok('--street-edge'));
  map.setPaintProperty('rua-borda','line-opacity',sat?.35:1);
  map.setPaintProperty('rua','line-color',['case',['==',['get','maj'],1],tok('--major'),tok('--street')]);
  map.setPaintProperty('rua','line-opacity',sat?.55:1);
  map.setPaintProperty('rio','line-color',tok('--velhas'));
  map.setPaintProperty('bairro-pt','circle-color',['case',['==',['get','hit'],1],tok('--hit'),tok('--muted')]);
  map.setPaintProperty('rua-nome','text-color',sat?'#ffffff':tok('--label'));
  map.setPaintProperty('rua-nome','text-halo-color',sat?'rgba(10,25,40,.85)':tok('--map'));
}
const vis=(ids,on)=>ids.forEach(l=>map.setLayoutProperty(l,'visibility',on?'visible':'none'));
const $=id=>document.getElementById(id);
$('sat').onchange=()=>base();
$('relevo').onchange=e=>vis(['sombra'],e.target.checked);
$('t3d').onchange=e=>{const p=e.target.checked; map.setTerrain(p?{source:'dem',exaggeration:EXAG}:null); map.easeTo({pitch:p?55:0,bearing:p?-12:0,duration:700});};
$('geo').onchange=e=>{vis(['geo'],e.target.checked);$('lgeo').hidden=!e.target.checked;};
$('sgb').onchange=e=>{vis(['sgb-fill','sgb-line'],e.target.checked);$('lsgb').hidden=!e.target.checked;};
$('ocor').onchange=e=>ocMk.forEach(m=>m.getElement().style.display=e.target.checked?'':'none');
$('rel').onchange=e=>vis(['relatos-c'],e.target.checked);
sv.oninput=update; ss.oninput=update;
function retheme(){ try{base();}catch(e){} update(); }
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',retheme);
new MutationObserver(retheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
Promise.all([px(D.lv),px(D.ls)]).then(([a,b])=>{LVd=a;LSd=b;update();});

})();
