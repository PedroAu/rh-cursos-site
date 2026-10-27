# Revisão visual integrada — público e portais RH UI v3

Data: 2026-10-08. **PASS visual e técnico nas superfícies representativas das Stories 22.5–22.10 e 22.17–22.18**, com uma pendência editorial P3 registrada abaixo. Fontes deste lote congeladas após o rerun final.

## Cobertura

21 stories públicas e 8 stories de portais renderizam componentes reais com dados sintéticos isolados. Público usa o PublicLayout; portais usam o DashboardShell de aluno/instrutor. A identidade da conta nos portais é somente uma substituição de contexto da story: não cria autenticação nem dispara os efeitos de sessão do AppStore. Bootstrap público desabilitado; criação de leads e pré-inscrições rejeitada por providers da fixture.

HTTP fora de localhost, WebSockets e caminhos `/lp/` bloqueados no harness; APIs locais respondem 503. Nenhum dos dois prefixos protegidos da LP foi acessado, testado ou capturado. A story de artigo ajusta apenas o histórico local do iframe para reproduzir sua resolução de slug; a confirmação recebe uma referência sintética em sessionStorage.

Todas as stories foram verificadas em **375, 768 e 1440 CSS px**, além de **720 CSS px como equivalente de reflow a 200%** numa janela de 1440. Não foi medido o zoom nativo do navegador.

| Story | Superfícies e estados | Resultado |
| --- | --- | --- |
| 22.5 | Catálogo e agenda populados/vazios; busca sem resultados; calendário | PASS |
| 22.6 | Detalhe de curso populado e não encontrado; programa, instrutor, FAQ e seleção de turma | PASS |
| 22.7 | In-company e contato; formulários inválidos; erro de envio com conteúdo preservado; modal de orçamento | PASS |
| 22.8 | Institucional; blog populado/vazio/indisponível; artigo/não encontrado; newsletter com erro | PASS; pendência P3 editorial |
| 22.9 | Login, recuperação e atualização de senha; falhas sintéticas de serviço | PASS |
| 22.10 | Pré-inscrição válida/inválida; erro de envio; confirmação e ausência de referência | PASS |
| 22.17 | Aluno: populado, vazio, indisponível e sessão expirada; shell e tabela por teclado | PASS |
| 22.18 | Instrutor: populado, turma sem alunos, vazio, indisponível e sessão expirada; shell e tabela por teclado | PASS |

Revisão humana das capturas: identidade, hierarquia, densidade, legibilidade, cartões, navegação, feedback e reflow. Foram verificadas as capturas dos viewports e feitas capturas adicionais dos elementos corrigidos, para evitar a redução de páginas muito longas.

As capturas efêmeras originais não permaneceram disponíveis no checkout. O conjunto representativo foi reconstruído e versionado em 27/10/2026 sobre o candidato publicado: [pasta persistente](evidence/epic22-signoff-2026-10-27/public-portals/), [catálogo mobile](evidence/epic22-signoff-2026-10-27/public-portals/courses-375.png), [destaque editorial](evidence/epic22-signoff-2026-10-27/public-portals/blog-375.png), [artigo mobile](evidence/epic22-signoff-2026-10-27/public-portals/post-375.png), [modal de orçamento](evidence/epic22-signoff-2026-10-27/public-portals/quote-invalid-375.png), [login mobile](evidence/epic22-signoff-2026-10-27/public-portals/login-375.png), [confirmação mobile](evidence/epic22-signoff-2026-10-27/public-portals/confirmation-375.png), [portal do aluno desktop](evidence/epic22-signoff-2026-10-27/public-portals/portal-student-1440.png) e [portal do instrutor](evidence/epic22-signoff-2026-10-27/public-portals/portal-instructor-1440.png). A decisão humana consolidada está em [`epic22-human-signoff-2026-10-27.md`](epic22-human-signoff-2026-10-27.md).

## Correções concluídas

- Catálogo e agenda: singular de curso/turma e remoção da contagem duplicada da agenda.
- Gradientes inline de catálogo, blog e institucional: `in_srgb` substituído pela sintaxe CSS `in srgb`, restabelecendo as ilustrações. A suíte verifica que o background computado não é `none`.
- Destaque do blog: fundo petróleo/azul, etiqueta com contraste e glifo decorativo oculto da árvore acessível.
- Blog/newsletter e artigo: colunas com largura mínima controlada; preenchimento local dos cartões ajustado; CTA relacionado pode quebrar linha no mobile. Texto de implementação comercial substituído por uma orientação ao leitor.
- Contato: cartões sem preenchimento duplicado e conteúdo que pode quebrar linha, eliminando overflow no mobile.
- In-company: CTAs podem quebrar de linha no tablet/reflow, eliminando overflow em 720 px.
- Login, recuperação e confirmação: preenchimento duplicado removido, com campos mais largos e título da confirmação adaptado ao mobile.
- Detalhe: avaliação com papel acessível de imagem, contraste do status de turma aberto e remoção de `main` aninhado.
- Modal de orçamento: scrim escopado, botão de fechar com alvo de 44 px e captura do disparador antes do autofocus. Tab permanece no modal e Escape restaura o foco.

## Gates finais

| Gate | Resultado |
| --- | --- |
| Playwright público integrado | **108/108** |
| Playwright portais integrados | **32/32** |
| Total no rerun final, worker único | **140/140**, 1,7 min |
| Axe WCAG 2 A/AA e 2.1 A/AA, overflow em todos os estados capturados | PASS |
| Teclado: skip link, busca, calendário, envio de login, tabelas dos portais | PASS |
| Modal: scrim, Tab contido, validação, Escape e retorno de foco em 375/1440 | PASS |
| Pré-inscrição inválida: foco no primeiro campo; erro preserva os dados | PASS |
| Erros de contato, in-company, newsletter, login e recuperação | PASS |
| Unitários focados, 13 arquivos | **75/75** |
| ESLint dos arquivos alterados | PASS |
| TypeScript, `tsconfig.epic22.json` | PASS |
| Storybook estático reconstruído | PASS |
| `git diff --check` | PASS |

O runner allowlisted inclui `tests/storybook-public-integrated-v3.spec.ts` e a suíte ampliada `tests/storybook-portals-v3.spec.ts`. Esta revisão não executou novamente as demais suítes do runner.

## Pendência não bloqueadora

**P3 histórico — concordância editorial com um registro:** o lote original registrou “1 publicações”. A captura persistente atual [`blog-375.png`](evidence/epic22-signoff-2026-10-27/public-portals/blog-375.png) mostra `1 publicação`; a pendência editorial foi resolvida no estado publicado.

## Limites do parecer

Fixtures não demonstram RBAC, autenticação real, dados ou persistência de produção. Build completo do aplicativo, E2E autenticado, performance/Lighthouse, publicação e aprovação de conteúdo comercial pertencem aos gates integrados posteriores. O build do Storybook mantém aviso de chunk acima de 500 kB; esta rodada não mediu performance. Não foram modificados tokens globais ou os dois prefixos protegidos da LP. Este parecer não altera automaticamente o status global de conclusão das stories.

## Arquivos do lote de revisão

Implementação:

- `src/views/public/Courses.tsx`
- `src/views/public/Agenda.tsx`
- `src/views/public/CourseDetail.tsx`
- `src/views/public/InCompany.tsx`
- `src/views/public/Contact.tsx`
- `src/views/public/About.tsx`
- `src/views/public/Blog.tsx`
- `src/views/public/BlogPost.tsx`
- `src/views/public/Login.tsx`
- `src/views/public/PasswordRecovery.tsx`
- `src/views/public/EnrollmentSuccess.tsx`
- `src/components/in-company/quote-modal.tsx`
- `src/components/in-company/quote-modal.module.css`

Harness:

- `src/views/public/PublicIntegrated.stories.tsx`
- `src/views/portal/Portals.stories.tsx`
- `tests/storybook-public-integrated-v3.spec.ts`
- `tests/storybook-portals-v3.spec.ts`
- `scripts/run-storybook-a11y.mjs`

O manifesto efêmero original não permaneceu no checkout. A reconstrução persistente atual possui [manifesto SHA-256 versionado](evidence/epic22-signoff-2026-10-27/manifest.sha256).
