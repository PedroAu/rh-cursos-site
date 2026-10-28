# Reconciliação da copy pública aprovada

Status: concluída no candidato local e publicada em produção em 27/10/2026; aprovação editorial humana permanece separada

## Decisão de escopo

A decisão humana registrada em 13/10/2026 autorizou aplicar somente a redação pública aprovada, preservando layout, componentes, rotas, handlers, validações, consentimentos, fontes de dados, checkout e pagamentos. A reconciliação foi feita sobre `origin/main` já atualizado, sem substituir melhorias posteriores de segurança, datas, preço, navegação, métricas ou cobertura de testes.

O escopo inclui home, cursos, agenda, sobre, in-company, consultoria, contato, blog, detalhe de curso, rodapé, metadados e a abertura da landing page Departamento Pessoal do Zero. Dados editoriais específicos de cursos continuam vindo do CMS/banco.

## Resultado

- Copy pública alinhada a eSocial, Departamento Pessoal e folha.
- CTAs mantêm os destinos existentes e distinguem pré-inscrição, manifestação de interesse e pagamento.
- Metadados e descrições de curso foram atualizados sem mudar canonical, slug ou a estrutura JSON-LD.
- Expectativas de testes foram atualizadas apenas para os novos textos; coberturas mais novas do branch-base foram preservadas.
- Quatro baselines visuais foram regenerados depois de inspeção humana local das mudanças intencionais de texto e altura: hero da home, home desktop, home mobile e filtros do catálogo.

## Evidências no estado reconciliado

| Gate | Resultado | O que comprova |
| --- | --- | --- |
| Vitest focado | 45/45 PASS | Contratos de home, detalhe, LP, consumidores de lead e SEO com a copy atual |
| Vitest completo | 144 arquivos, 1.264/1.264 PASS | Ausência de regressão unitária no estado reconciliado |
| Playwright focado | 11/11 PASS | Agenda, LP DP Zero e jornadas públicas no bundle de produção local |
| Playwright de governança | 8/8 PASS após regeneração e nova comparação | Acessibilidade A/AA das rotas críticas e estabilidade dos baselines revisados |
| Next.js Playwright build | PASS, 51 páginas geradas | Compilação e renderização estática com ambiente sintético isolado |
| `git diff --check` | PASS | Ausência de erros de whitespace no conjunto reconciliado |

O primeiro teste da jornada de contato recebeu `503` porque o runtime local das Edge Functions estava parado, enquanto banco e API estavam ativos. Após iniciar `supabase functions serve` no ambiente local isolado, a mesma suíte passou 7/7. Isso confirma a dependência do harness e não representa deploy de função.

## Limites e rollback

No escopo original desta reconciliação, nenhum deploy, push, publicação, migração remota, pagamento ou envio real foi executado. Posteriormente, a autorização de 27/10/2026 promoveu o mesmo Git tree validado à produção. Pagamento e envio reais continuam não executados. O rollback operacional de produção promove a versão anterior imutável `22023b9b-e845-4b98-af45-a36f64478005` pelo fluxo oficial. O revert deste commit, incluindo os quatro PNGs de baseline, é somente a estratégia de correção do repositório.

## Evidência pós-publicação

- commit publicado: `91ec57653f0c27a713e86d584a7dd0d0c011d11a`;
- pipeline oficial: [40532481861](https://github.com/PedroAu/rh-cursos-site/actions/runs/40532481861), `success`;
- home pública: HTTP 200;
- conteúdo da home conferido no HTML servido: `Cursos de eSocial, Departamento Pessoal e Folha`, `Formação em eSocial, Departamento Pessoal e folha` e `eSocial, DP e folha` presentes;
- domínio apex: HTTP 308 para `https://www.rhcursos.com.br/`;
- registro consolidado: [`docs/qa/release-production-2026-10-27.md`](../qa/release-production-2026-10-27.md).

Esses sinais provam publicação do bundle, disponibilidade imediata das rotas e presença dos três trechos estáveis conferidos no HTML da home. Os testes locais do mesmo Git tree ampliam a cobertura da copy; o smoke remoto isoladamente não prova aprovação editorial adicional, indexação, tráfego ou conversão.
