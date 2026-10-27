# Reconciliação da copy pública aprovada

Status: concluída no candidato local; publicação não autorizada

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

Nenhum deploy, push, publicação, migração remota, pagamento ou envio real foi executado. Os testes de integração usam o ambiente local isolado e não comprovam comportamento no provedor ou em produção. O rollback é o revert do commit desta tranche, incluindo os quatro PNGs de baseline.
