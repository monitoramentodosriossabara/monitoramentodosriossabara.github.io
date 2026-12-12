/* Constantes comuns às páginas do painel. Carregar ANTES dos outros scripts.
   A chave abaixo é a chave PÚBLICA (publishable) do Supabase: pode aparecer no código.
   Quem protege os dados são as regras de acesso (RLS) do banco, não o segredo da chave. */
const URL_API='https://ekfyviemlszovciroacn.supabase.co/rest/v1/';
const KEY='sb_publishable_Bhsw4dhgFwk0jno5kZMeYQ_3tfouypX';
/* Pasta assets/ (descoberta a partir do endereço deste arquivo; serve de qualquer página). */
const ASSETS=new URL('../',document.currentScript.src).href;
