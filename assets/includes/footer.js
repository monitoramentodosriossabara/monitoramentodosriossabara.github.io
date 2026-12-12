// Rodapé do site. Uso: <script src="…/assets/includes/footer.js"></script> no ponto onde o rodapé aparece.
// O texto muda conforme a página, identificada pela classe do <body>: pg-agora, pg-previsao ou pg-mapa.
(function(){
  var pg=['agora','previsao','mapa'].filter(function(p){return document.body.classList.contains('pg-'+p);})[0];
  var F={
    agora:`<footer>
  <div><strong>Morou ou mora na beira do rio?</strong> <a href="https://monitoramentodosriossabara.github.io/relato/">Conte o que você lembra das enchentes</a> (pode mandar áudio e fotos).</div>
  <div><a href="https://monitoramentodosriossabara.github.io/painel/mapa/#fontes" class="btnf">Fontes dos dados</a></div>
    <div>Painel desenvolvido por <strong>Simone de Figueiredo Cunha</strong> com auxílio de IA.</div>
  <div>Dúvidas ou sugestões sobre o painel? Fale comigo no Instagram: <a href="https://www.instagram.com/euasimonecunha/" target="_blank" rel="noopener"><strong>@euasimonecunha</strong></a></div>
</footer>`,
    previsao:`<footer>
  <div>Previsão e alertas do <a href="https://portal.inmet.gov.br/">INMET</a>; chuva em milímetros do <a href="https://open-meteo.com/">Open-Meteo</a>. O painel não usa a previsão para definir os estágios dos rios: os estágios usam o nível dos rios e a chuva que já caiu, medida nos pluviômetros. Para alertas, o que vale são os alertas oficiais da Defesa Civil.</div>
  <div>Painel desenvolvido por <strong>Simone de Figueiredo Cunha</strong> com auxílio de IA.</div>
  <div>Dúvidas ou sugestões sobre o painel? Fale comigo no Instagram: <a href="https://www.instagram.com/euasimonecunha/" target="_blank" rel="noopener"><strong>@euasimonecunha</strong></a></div>
</footer>`,
    mapa:`<footer class="rodape">
  <p class="aviso"><button type="button" class="btnfontes" data-fontes style="margin-left:0">Fontes dos dados</button></p>
  <p class="autoria">Painel desenvolvido por <strong>Simone de Figueiredo Cunha</strong> com auxílio de IA.</p>
  <p class="autoria">Dúvidas ou sugestões sobre o painel? Fale comigo no Instagram: <a href="https://www.instagram.com/euasimonecunha/" target="_blank" rel="noopener"><strong>@euasimonecunha</strong></a></p>
</footer>`
  };
  document.currentScript.insertAdjacentHTML('beforebegin',F[pg]||'');
})();
