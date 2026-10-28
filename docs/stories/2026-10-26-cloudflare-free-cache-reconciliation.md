# Reconciliação do cache e do orçamento Cloudflare Free

Status: reconciliação concluída localmente; o mesmo Git tree foi publicado e revalidado posteriormente, em 27/10/2026

## Contexto e decisão

A correção publicada em 05/10/2026 estabeleceu cache incremental em Workers KV, revalidação por Durable Object, interceptação de cache, ISR público de uma hora e bloqueio de prefetch automático nas superfícies autenticadas. O branch remoto atual ainda continha os bindings KV/DO e o runtime de origem em Durable Object, mas havia perdido a configuração OpenNext que os usa; o detalhe de curso também tinha voltado a ler searchParams no servidor, tornando a rota dinâmica.

No escopo original, esta reconciliação restaurou o contrato de cache sobre o runtime mais novo, sem alterar o plano, criar recursos, publicar Worker ou medir produção. A publicação e a medição imediata registradas ao fim do documento ocorreram depois, mediante autorização direta do usuário.

## Implementação

- open-next.config.ts volta a usar KV com cache regional, fila DO e interceptação.
- Blog e artigos usam ISR de 3.600 segundos, como as demais rotas públicas revalidáveis.
- O detalhe de curso volta a ser SSG/ISR; classId, checkout e slug continuam lidos no cliente por useSearchParams.
- O verificador pós-deploy consome o corpo das respostas e exige reutilização do cache na segunda leitura.
- Contratos estáticos cobrem bindings, flags, ISR, rota de curso, verificador e prefetch em /admin, /aluno e /instrutor.

## Evidências atuais

| Gate | Resultado | Limite |
| --- | --- | --- |
| Vitest focado | 12/12 PASS | Contratos de configuração e prefetch |
| Vitest completo | 146 arquivos, 1.276/1.276 PASS | Ausência de regressão unitária no estado reconciliado |
| Runtime Worker | 6/6 PASS | Encaminhamento DO, isolamento ALS/cookies/nonce, streams e falha fechada |
| Typecheck | PASS | Tipos da configuração e da rota reconciliada |
| OpenNext Cloudflare build | PASS | 51 páginas; home, blog, cursos, agenda, sobre e sitemap em ISR de 1 hora; dois cursos em SSG |
| Wrangler dry-run | PASS | Exporta DOQueueHandler e OriginRuntime; reconhece KV, fila DO, autorreferência e assets |
| Preview workerd local | PASS | Home, detalhe de curso com query e resposta RSC retornaram 200 com x-opennext-cache: HIT |
| Playwright focado | 12/12 PASS | Checkout, deeplink legado e jornadas públicas preservados |

O preview exigiu Host: www.rhcursos.com.br e X-Forwarded-Proto: https para representar a borda canônica; chamadas diretas ao host local foram redirecionadas pelo contrato de canonicalização.

## Limites e rollback

Os resultados locais comprovam configuração, bundle e comportamento em workerd. A publicação posterior comprovou deploy pelo pipeline oficial e três leituras consecutivas da home com HTTP 200, `x-opennext-cache: HIT` e `cache-control` de ISR/revalidação. Isso não comprova CPU fria/quente, cotas compartilhadas, billing ou cache global em todas as regiões.

O Worker ativo após o deploy é `d76f8304-286f-4ff1-bc68-b17d02d82ecb`; a versão anterior identificada para rollback é `22023b9b-e845-4b98-af45-a36f64478005`. A remoção da configuração volta a deixar os bindings sem consumidor e não é recomendada. Evidência consolidada: [`docs/qa/release-production-2026-10-27.md`](../qa/release-production-2026-10-27.md).
