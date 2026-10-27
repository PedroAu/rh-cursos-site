# Épica 22 — pacote de sign-off humano

**Data:** 27/10/2026
**Escopo:** Stories 22.0 a 22.20
**Estado técnico:** implementado, testado e publicado
**Decisão humana:** pendente

## O que este pacote permite decidir

Este documento concentra a aprovação editorial, visual e operacional que os testes não podem conceder. A aprovação não cria cobrança, não envia mensagem, não altera dados e não autoriza uma publicação futura diferente do commit já registrado.

## Evidência atual e persistente

- Storybook reconstruído no commit documental atual sobre o mesmo código publicado;
- 22 cenários representativos executados em Chromium, todos PASS;
- Axe WCAG 2 A/AA e 2.1 A/AA sem violações nos estados capturados;
- nenhum overflow horizontal do documento nos viewports capturados;
- foco, Escape, drawer, modal, tabela rolável e estados de erro exercitados nos cenários selecionados;
- 22 PNGs versionados, com SHA-256 em [`manifest.sha256`](evidence/epic22-signoff-2026-10-27/manifest.sha256).

O conjunto é curado para decisão humana; as suítes integrais e seus limites permanecem documentados em [`epic22-g3-identidade-rh.md`](epic22-g3-identidade-rh.md), [`epic22-admin-visual-review-2026-10-08.md`](epic22-admin-visual-review-2026-10-08.md) e [`epic22-public-portals-visual-review-2026-10-08.md`](epic22-public-portals-visual-review-2026-10-08.md).

## Galeria — administração

- [Dashboard desktop](evidence/epic22-signoff-2026-10-27/admin/dashboard-1440.png)
- [Cursos mobile](evidence/epic22-signoff-2026-10-27/admin/courses-375.png)
- [Drawer mobile](evidence/epic22-signoff-2026-10-27/admin/admin-drawer-375.png)
- [Pré-inscrições e matrículas desktop](evidence/epic22-signoff-2026-10-27/admin/enrollments-1440.png)
- [Erro da linha do tempo mobile](evidence/epic22-signoff-2026-10-27/admin/lead-timeline-error-375.png)
- [Erro de salvamento do blog mobile](evidence/epic22-signoff-2026-10-27/admin/blog-editor-error-375.png)
- [Processo da RH desktop](evidence/epic22-signoff-2026-10-27/admin/process-1440.png)

## Galeria — público e autenticação

- [Catálogo mobile](evidence/epic22-signoff-2026-10-27/public-portals/courses-375.png)
- [Agenda desktop](evidence/epic22-signoff-2026-10-27/public-portals/agenda-1440.png)
- [Detalhe de curso desktop](evidence/epic22-signoff-2026-10-27/public-portals/detail-1440.png)
- [In-company mobile](evidence/epic22-signoff-2026-10-27/public-portals/in-company-375.png)
- [Contato mobile](evidence/epic22-signoff-2026-10-27/public-portals/contact-375.png)
- [Institucional desktop](evidence/epic22-signoff-2026-10-27/public-portals/about-1440.png)
- [Blog mobile](evidence/epic22-signoff-2026-10-27/public-portals/blog-375.png)
- [Artigo mobile](evidence/epic22-signoff-2026-10-27/public-portals/post-375.png)
- [Login mobile](evidence/epic22-signoff-2026-10-27/public-portals/login-375.png)
- [Pré-inscrição mobile](evidence/epic22-signoff-2026-10-27/public-portals/checkout-375.png)
- [Confirmação mobile](evidence/epic22-signoff-2026-10-27/public-portals/confirmation-375.png)
- [Modal de orçamento inválido mobile](evidence/epic22-signoff-2026-10-27/public-portals/quote-invalid-375.png)

## Galeria — portais

- [Portal do aluno desktop](evidence/epic22-signoff-2026-10-27/public-portals/portal-student-1440.png)
- [Portal do aluno após rolagem horizontal por teclado](evidence/epic22-signoff-2026-10-27/public-portals/portal-student-768.png)
- [Portal do instrutor desktop](evidence/epic22-signoff-2026-10-27/public-portals/portal-instructor-1440.png)

## Limites que exigem escolha humana

1. As capturas usam fixtures sintéticas isoladas; autenticação, RBAC e persistência real são comprovados por testes separados, não pelas imagens.
2. Axe, teclado e reflow equivalente a 200% passaram. Não houve sessão nativa com leitor de tela nem zoom nativo a 200%.
3. O LCP simulado histórico ficou acima de 2,5 s, enquanto o observado e o perfil fornecido ficaram abaixo de 130 ms; não há INP de campo aprovado.
4. A publicação técnica e o smoke passaram, mas isso não representa aprovação editorial ou visual do responsável.

## Decisão solicitada

Marcar uma opção em cada grupo ou registrar a decisão equivalente no chat.

### A. Identidade e superfícies

- [ ] **Aprovo** identidade, hierarquia, navegação, conteúdo e estados representativos de público, admin e portais.
- [ ] **Solicito ajustes** antes da aprovação, descritos abaixo.

### B. Acessibilidade manual

- [ ] **Aceito a evidência automatizada e o reflow equivalente** para este release; a sessão nativa fica como melhoria futura.
- [ ] **Exijo sessão nativa** com leitor de tela e zoom a 200% antes do fechamento.

### C. Performance de campo

- [ ] **Aceito o gate técnico atual**, mantendo LCP/INP de campo como observação pós-release.
- [ ] **Exijo dados de campo adicionais** antes do fechamento.

### D. Fechamento formal

- [ ] **Aprovo promover as Stories 22.0–22.20 para `Done`**, preservando os limites acima.
- [ ] **Não aprovo ainda**; registrar ajustes necessários.

### Observações do responsável

<!-- Registrar aqui ou responder no chat. -->

## Efeito da aprovação

Com A, B, C e D aprovados, as 21 stories saem de `Review Gate Deferred` para `Done`. Isso eleva o índice formal de 151/176 para 172/176 (**97,7%**). As quatro stories restantes continuam separadas porque exigem decisões de produto e implementação; cobrança e envio reais permanecem gates comerciais independentes.
