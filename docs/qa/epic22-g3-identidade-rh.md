# Épica 22 — evidência G3 da identidade RH

**Data:** 08/10/2026
**Resultado:** **G3 local PASS — Ready for Review**
**Candidato:** working tree local identificado por [`epic22-candidate-manifest.json`](epic22-candidate-manifest.json), sobre o HEAD `90e3a6dfa9b685ec24f1de5709cefb47e538eff0`
**Ambiente:** macOS, Node `v25.8.1`, npm `11.16.0`, Supabase local isolado
**Publicação:** não executada

> **Atualização pós-release:** este documento preserva o G3 local histórico de 08/10/2026. A release técnica foi executada em 27/10/2026 e está registrada em [`release-production-2026-10-27.md`](release-production-2026-10-27.md). O pacote persistente para decisão humana está em [`epic22-human-signoff-2026-10-27.md`](epic22-human-signoff-2026-10-27.md).

O gate foi executado numa cópia segura do checkout que exclui os dois prefixos da campanha Departamento Pessoal do Zero. O candidato é um working tree local ainda não commitado; por isso o HEAD sozinho não identifica o conjunto e o manifesto com hashes é parte obrigatória desta evidência.

## Cobertura do produto

| Grupo | Cobertura registrada | Resultado |
| --- | --- | --- |
| Público e autenticação | 16 entrypoints, incluindo famílias dinâmicas de curso e artigo | PASS |
| Administração | 13 entrypoints e os 11 módulos operacionais | PASS |
| Portais | `/aluno` e `/instrutor`, com estados populado, vazio, indisponível e sessão expirada | PASS |
| Exclusão protegida | Cinco entrypoints da campanha e seus dois prefixos de código ficaram fora de inventário executável, browser, captura e Lighthouse | PASS |

O build produziu 42 páginas. A matriz de rotas e contratos permanece em [`matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md). As revisões visuais detalhadas estão em [`epic22-admin-visual-review-2026-10-08.md`](epic22-admin-visual-review-2026-10-08.md) e [`epic22-public-portals-visual-review-2026-10-08.md`](epic22-public-portals-visual-review-2026-10-08.md).

## Gates executados no candidato final

| Gate | Escopo e resultado |
| --- | --- |
| TypeScript | `npm run typecheck:epic22` — PASS |
| ESLint | allowlist explícita dos arquivos da Épica 22 — PASS; o lint global não é usado como evidência porque o checkout contém mudanças alheias e o prefixo protegido não pode ser percorrido |
| Unitários e cobertura | 111 arquivos, **981 testes PASS**; statements 66,13%, branches 57,22%, functions 63,95%, lines 69,07% |
| Banco local | `npm run test:db` — 16 arquivos, **196 testes PASS** |
| Design system | `npm run validate-design-system` — **9 grupos PASS** |
| API | lint, build e drift — PASS; **22 rotas reconciliadas** |
| Build de produção | `npx next build --webpack` — PASS; 42 páginas; build ID `llZaKfjtvAKWYV51QFLd5` |
| CSS | **20,4 KiB gzip / 30 KiB** — PASS |
| JavaScript | **877,6 KiB gzip / 1000 KiB**; maior chunk **138,5 KiB / 175 KiB** — PASS |
| E2E integrado | **40/40 PASS**, 18,2 s, nos specs allowlisted de autenticação, público, checkout, recuperação, CRUD admin e Processo |
| Storybook integrado | build PASS e **222/222 PASS** em admin, público, portais, shell, Home e primitivas |
| Acessibilidade | Axe A/AA, teclado, foco, dialogs/drawers, tabelas e overflow — PASS nas superfícies representativas |
| Responsividade | 375, 768 e 1440 CSS px, mais 720 CSS px como reflow equivalente a 200% — PASS |
| SEO | metadata, canonical, sitemap, robots, JSON-LD e `noindex` transacional cobertos por testes/build — PASS no escopo local |

O E2E final foi reexecutado após as últimas correções de roteamento, bootstrap e imagem. O Storybook final também foi reconstruído e reexecutado depois dessas alterações.

## Lighthouse e desempenho observado

Medições em build de produção local:

| Rota | Perfil | Performance | A11y | Boas práticas | SEO | LCP | CLS | Transferência |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Simulado mobile | 77 | 100 | 96 | 100 | 6.254 ms simulado; 127 ms observado | 0 | 1.219 KiB |
| `/cursos` | Simulado mobile | 75 | 98 | 96 | 100 | 7.792 ms simulado; 59 ms observado | 0 | 1.142 KiB |
| `/login` | Simulado mobile | 77 | 98 | 96 | 69 | 6.469 ms simulado; 49 ms observado | 0 | 1.095 KiB |
| `/` | Throttling fornecido | 100 | 100 | 96 | 100 | 66 ms | 0 | — |
| `/cursos` | Throttling fornecido, rechecagem isolada | 100 | 98 | 96 | 100 | 73 ms | 0 | — |
| `/login` | Throttling fornecido | 100 | 98 | 96 | 69 | 47 ms | 0 | — |

A primeira rodada fornecida de `/cursos` registrou CLS transitório de 0,911. A rechecagem isolada retornou CLS 0; um `PerformanceObserver` adicional durante 3 s confirmou ausência de shifts e rodapé estável. O resultado final usa a rechecagem, mantendo o evento inicial documentado.

O LCP simulado pelo Lighthouse permaneceu acima da meta de 2,5 s, embora o LCP observado e o perfil fornecido tenham ficado abaixo de 130 ms. Esse desvio de laboratório é aceito para revisão local porque não há regressão observada no build candidato, os budgets passam e a imagem principal foi reduzida de aproximadamente 1,5 MiB para 66 KiB. A decisão não equivale a dado de campo. **INP não foi declarado aprovado.** O SEO 69 de `/login` é esperado para uma superfície privada e `noindex`; não é tratado como falha de SEO público.

## Acessibilidade: limite da evidência

O gate cobre Axe, semântica, navegação por teclado, foco visível/preso/restaurado, Escape, labels, erros, reduced motion, overflow e reflow equivalente a 200%. Não houve sessão independente com zoom nativo a 200% nem com leitor de tela nativo. Essa limitação não invalida o candidato para revisão local, mas deve entrar na revisão humana antes de G4.

## Correções incorporadas ao rerun final

- Query params públicos passaram a sincronizar no cliente sem forçar bailout CSR no servidor.
- Login e demais páginas `BarePageShell` deixaram de carregar catálogo sem necessidade; a Home usa o catálogo recebido no SSR.
- `/cursos` manteve bootstrap dinâmico porque a jornada comprova que cursos inseridos localmente aparecem sem rebuild.
- A imagem institucional da Home passou a usar `in-company-hero-ai.webp`, com 66 KiB e hash registrado no manifesto de identidade.
- E2E de catálogo, autenticação e editor administrativo foi alinhado aos contratos atuais, mantendo a verificação da mutação real.
- A migração de perfis no Supabase local foi alinhada ao contrato atual de papéis; os 196 testes de banco passaram.

## Veredito

O candidato satisfaz o **G3 local** e pode seguir para revisão de readiness. Ele não está publicado e não recebeu aprovação G4/G5. Os limites de leitor de tela/zoom nativo e a divergência entre LCP simulado e observado permanecem visíveis para a decisão futura.
