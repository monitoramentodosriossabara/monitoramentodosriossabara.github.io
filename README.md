# Rios de Sabará

Painel voluntário e não oficial sobre os rios de Sabará (MG). Em caso de risco, siga a Defesa Civil: 199 · Bombeiros: 193.
Endereço: https://monitoramentodosriossabara.github.io/painel/

Site estático (GitHub Pages, publica a branch `main`). Os dados vêm de um banco Supabase, preenchido por funções que coletam ANA, Cemaden e INMET.

## Páginas

| Endereço | Arquivo | O que é |
|---|---|---|
| `/painel/` | `painel/index.html` | **Agora**: situação dos rios, chuva, alertas da Defesa Civil |
| `/painel/previsao/` | `painel/previsao/index.html` | **Previsão** do INMET para Sabará e cidades da bacia |
| `/painel/mapa/` | `painel/mapa/index.html` | **Mapa**, **Histórico** das cheias e **Como funciona** (três abas) |
| `/relato/` | `relato/index.html` | Formulário para moradores contarem as enchentes que viveram |
| `/mt3yc9ux7y/…` | `mt3yc9ux7y/` | Só redireciona para os endereços novos (links antigos) |

## Pasta `assets/`

- `css/` — `core.css` (comum a Agora e Previsão), `agora.css`, `previsao.css`, `mapa.css`, `leaflet.css`.
- `js/const.js` — endereço do banco, chave **pública** do Supabase e `ASSETS`. Carrega primeiro.
- `js/agora.js`, `previsao.js`, `mapa.js`, `historico.js`, `mapa-abas.js` … — o código de cada página.
- `js/*-dados.js`, `mapa-geo.js` — só dados (rios, ruas, séries históricas). **Não é código.**
- `js/relatos.js` — lista dos relatos mostrados no mapa (`[latitude, longitude, título, texto]`, sem nome e sem número da casa).
- `includes/header.js`, `footer.js` — cabeçalho e rodapé iguais em todas as páginas (escolhem o texto pela classe do `<body>`: `pg-agora`, `pg-previsao`, `pg-mapa`).
- `images/` — `nivel-velhas.png`, `nivel-sabara.png` (até onde a água chega, por nível do rio) e `risco-geologico.png`.
- `fonts/` — fontes do mapa 3D.

## Como mudar as coisas mais comuns

- **Novo relato no mapa:** acrescentar uma linha em `assets/js/relatos.js`.
- **Pluviômetros da tabela da página Agora:** lista `PLUV` no começo de `assets/js/agora.js`.
- **Cores e tema escuro:** `assets/css/core.css` (Agora e Previsão) e `assets/css/mapa.css` (Mapa tem paleta própria).
- **Texto do rodapé:** `assets/includes/footer.js`.

## Observações

- A chave `sb_publishable_…` é pública de propósito. A proteção dos dados é feita pelas regras de acesso (RLS) do banco.
- `painel/rt.js` e `painel/aviso.js` são cópias antigas, mantidas por alguns dias para páginas em cache; podem ser apagadas depois.
- Estrutura de pastas proposta por Bráulio Figueiredo (revisão técnica do código), aplicada sobre o site atual.
