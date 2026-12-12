// Cabeçalho e navegação do site. Uso: <script src="…/assets/includes/header.js"></script> no ponto onde o cabeçalho aparece.
// A página é identificada pela classe do <body>: pg-agora, pg-previsao ou pg-mapa.
(function(){
  var B='https://monitoramentodosriossabara.github.io/painel/', R='https://monitoramentodosriossabara.github.io/relato/';
  var pg=['agora','previsao','mapa'].filter(function(p){return document.body.classList.contains('pg-'+p);})[0];
  var cur=function(p){return pg===p?' aria-current="page"':'';};
  // No Mapa, "Mapa", "Histórico" e "Como funciona" são abas da própria página (botões); nas outras, links para ele
  var mapa=pg==='mapa';
  var aba=function(id,tab,rotulo,hash,sel){return mapa
    ?'<button type="button" role="tab" id="'+id+'" aria-controls="'+tab+'" aria-selected="'+sel+'">'+rotulo+'</button>'
    :'<a href="'+B+'mapa/#'+hash+'">'+rotulo+'</a>';};
  var html='<header class="site"><div class="in">\n'
   +'  <a class="brand" href="'+B+'">Rios de <span>Sabará</span></a>\n'
   +'  <nav class="abas"'+(mapa?' role="tablist"':'')+' aria-label="Seções">\n'
   +'    <a href="'+B+'"'+cur('agora')+'>Agora</a>\n'
   +'    <a href="'+B+'previsao/"'+cur('previsao')+'>Previsão</a>\n'
   +'    '+aba('t-mapa','tab-mapa','Mapa','mapa',true)+'\n'
   +'    '+aba('t-hist','tab-hist','Histórico','historico',false)+'\n'
   +'    '+aba('t-prever','tab-prever','Como funciona','como-funciona',false)+'\n'
   +'    <a href="'+R+'">Participe</a>\n'
   +'  </nav>\n</div></header>';
  document.currentScript.insertAdjacentHTML('beforebegin',html);
})();
