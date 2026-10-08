---
status: Ready for Review
epic: 22
story: "22.0"
title: "Decisões de marca, escopo e matriz de equivalência"
---

# Story 22.0 — Decisões de marca, escopo e matriz de equivalência

## Status

**Ready for Review** — G0 concluído no conjunto `rh-identidade-g0-2026-10-08-v1`; fundação 22.1 liberada.

## Executor Assignment

```yaml
executor: "@ux-design-expert"
quality_gate: "@architect"
quality_gate_tools:
  - revisão de proveniência e contrato visual
  - validação da matriz de equivalência
  - aprovação G0 por produto, UX e arquitetura
```

**Apoio:** `@sm` para rastreabilidade, `@po` para decisões de produto e `@qa` para revisar a verificabilidade dos critérios.

## Story

**Como** equipe de produto, design, arquitetura e engenharia da RH Cursos,
**quero** consolidar as decisões de marca, as adaptações ainda não representadas e a equivalência entre a prévia e os contratos reais,
**para** iniciar a migração visual sem inventar comportamento, perder jornadas ou afetar a LP Departamento Pessoal do Zero.

## Contexto e valor

A referência de 08/10/2026 aprova a direção visual pública e administrativa, mas não define integralmente autenticação, recuperação, checkout, confirmação, portais e editores administrativos. A demonstração também contém interações sem contrato de produção. Esta story transforma essas lacunas em decisões rastreáveis e conclui o gate G0 antes de qualquer alteração no runtime.

A story é documental e de produto/UX. Ela não altera componentes, tokens, estilos, rotas, dados, APIs, permissões, snapshots, publicação ou deploy.

## Dependências e fontes

- Sem dependência de story anterior.
- Épica e ordem: [`docs/epics/epic-22-identidade-rh-publico-admin-portais.md`](../epics/epic-22-identidade-rh-publico-admin-portais.md#backlog-e-ordem-de-implementação).
- Decisões pendentes e G0: [`docs/architecture/plano-implementacao-identidade-rh-2026-10.md`](../architecture/plano-implementacao-identidade-rh-2026-10.md#9-documentação-e-decisões-ainda-abertas) e [gates](../architecture/plano-implementacao-identidade-rh-2026-10.md#7-gates-de-execução-e-release).
- Contrato visual e precedência: [`docs/design-system/DESIGN.md`](../design-system/DESIGN.md#2-fontes-de-verdade-e-precedência).
- Cobertura real: [`docs/design-system/matriz-superficies-identidade-rh.md`](../design-system/matriz-superficies-identidade-rh.md#baseline-de-código-e-destino-visual).
- Referência congelada: [`docs/design-system/reference/identidade-rh-2026-10-08/README.md`](../design-system/reference/identidade-rh-2026-10-08/README.md#uso-na-implementação).
- Decisão arquitetural: [`docs/architecture/adr-017-identidade-visual-rh-cursos.md`](../architecture/adr-017-identidade-visual-rh-cursos.md#decisões).

## Acceptance Criteria

1. **Pacote de marca decidido e rastreável**
   - Logo horizontal, símbolo, variantes positiva/negativa, nomenclatura pública e assinatura institucional têm decisão explícita, responsável, data, arquivo autorizado e SHA-256.
   - A licença e os pesos aprovados de Open Sans local são registrados; Sansation/Gotham não entram por mera presença no acervo.
   - A fotografia institucional tem origem e autorização registradas. Se a imagem ilustrativa de IA permanecer, ela é identificada como ilustração e não como turma real.
   - Nenhuma assinatura é reconstruída como texto.

2. **Adaptações ausentes especificadas antes do código**
   - Existem especificações responsivas e de estados para `/login`, `/recuperar-senha`, `/auth/confirm`, `/cursos/[slug]/checkout`, `/inscricao-confirmada`, `/aluno` e `/instrutor`.
   - As especificações cobrem, quando aplicável: carregamento, vazio, indisponível, validação, erro, sucesso, link inválido/expirado, foco e retorno seguro.
   - Editores de blog e estados administrativos de salvar/falhar/descartar também possuem referência suficiente para as stories posteriores.
   - As adaptações usam os mesmos componentes e linguagem do Design System v3, sem criar um segundo sistema visual.

3. **Matriz controle → contrato concluída**
   - Cada controle interativo da prévia pública e administrativa é classificado como: `contrato existente`, `somente apresentação`, `fora do escopo` ou `nova iniciativa necessária`.
   - Para `contrato existente`, a matriz registra rota, componente/feature, origem dos dados, ação real, estados e testes que protegem o comportamento.
   - Funil/notas de leads, busca global, prioridades financeiras, edição lateral e edição de `/admin/paginas` não são promovidos sem contrato; recursos ausentes ficam omitidos ou viram backlog separado.
   - Matrícula, pagamento, realização da turma e seleção do Processo da RH permanecem conceitos distintos.

4. **Cobertura e fronteiras conferidas**
   - As 31 páginas autorizadas permanecem cobertas: 16 públicas/auth, 13 administrativas e dois portais.
   - Os 11 módulos administrativos e as rotas extras de criar/editar artigo estão representados com campos, ações e estados reais a preservar.
   - Datas, preços, vagas, endereços, contatos, depoimentos, instrutores e conteúdo comercial apontam para fontes operacionais; nenhuma fixture da prévia é aprovada como dado real.

5. **Exclusão estrita da LP Departamento Pessoal do Zero**
   - A decisão registrada é manter integralmente fora da Épica 22 os prefixos `src/features/public/landing-pages/departamento-pessoal-do-zero/` e `app/lp/departamento-pessoal-do-zero/`.
   - Nenhum arquivo desses prefixos é lido para inventário de consumidor, alterado, migrado, refatorado, tokenizado ou incluído em fixture, Axe, Playwright, screenshot, baseline ou snapshot desta story.
   - Mudança global com possível efeito indireto na LP bloqueia a execução e exige autorização e story próprias; preservar somente as pastas não é evidência suficiente de isolamento.

6. **G0 verificável e versionado**
   - Produto/PO, UX e arquitetura aprovam o mesmo conjunto versionado de decisões, adaptações e matriz de equivalência.
   - A evidência registra commit/SHA ou digest documental, data, responsáveis, pendências e consequência de cada pendência.
   - Story 22.1 só pode iniciar após este AC estar concluído; aprovação visual do protótipo, isoladamente, não satisfaz G0.

7. **Limite de execução preservado**
   - A implementação desta story altera somente documentação e referências novas versionadas.
   - Não há alteração de runtime, Supabase, schema, RLS, RBAC, API, conteúdo publicado, dependência, push, PR, workflow ou deploy.

## Tasks / Subtasks

- [x] **1. Congelar o inventário de entrada** (AC: 1, 4, 6)
  - [x] Conferir `manifest.json`, hashes, proveniência, licença e limitações da referência de 08/10.
  - [x] Registrar quais assets são candidatos e quais foram rejeitados, sem sobrescrever a pasta congelada.
  - [x] Vincular cada decisão ao arquivo/digest usado na aprovação.

- [x] **2. Fechar decisões de marca e conteúdo visual** (AC: 1)
  - [x] Obter decisão de produto sobre assinatura institucional, nomenclatura pública e variantes do logo.
  - [x] Confirmar Open Sans 400/600/700 local, licença, fallback e arquivos autorizados para 22.1.
  - [x] Decidir fotografia institucional ou uso explícito da ilustração de IA.

- [x] **3. Produzir adaptações das superfícies não prototipadas** (AC: 2)
  - [x] Especificar auth/recuperação/confirmação e seus estados.
  - [x] Especificar checkout/confirmação sem representar pré-inscrição como pagamento.
  - [x] Especificar portal aluno e portal instrutor preservando conteúdo, âncoras e papel.
  - [x] Especificar editores administrativos e feedback de persistência/falha/descarte.
  - [x] Revisar desktop 1440 px, tablet 768 px, mobile 375 px e zoom de 200%.

- [x] **4. Construir a matriz de equivalência** (AC: 3, 4)
  - [x] Inventariar somente controles e superfícies autorizados.
  - [x] Mapear controle, contrato, dados, permissões, estados, destino e teste existente.
  - [x] Marcar propostas sem contrato e seu tratamento: omitir ou abrir iniciativa separada.
  - [x] Confirmar os 31 entrypoints e os 11 módulos administrativos.

- [x] **5. Registrar e verificar a exclusão protegida** (AC: 5, 7)
  - [x] Garantir que ferramentas/documentos desta story não percorram os dois prefixos proibidos.
  - [x] Revisar o File List e o diff para ausência absoluta desses caminhos.
  - [x] Registrar que qualquer impacto global interrompe a migração até existir autorização específica.

- [x] **6. Executar revisão G0** (AC: 6, 7)
  - [x] Revisão de produto/PO: fatos comerciais, capacidades e itens fora do escopo.
  - [x] Revisão UX: composição, estados, responsividade e acessibilidade das adaptações.
  - [x] Revisão arquitetura: precedência, compatibilidade, isolamento e vínculo com ADR-017.
  - [x] Fixar digest/SHA da versão aceita e registrar pendências sem convertê-las em aprovação tácita.

## Dev Notes

### Regras técnicas extraídas das fontes

- A prévia é referência de direção, não autoridade para dados, permissões ou persistência. Código, schemas, read models e testes continuam como fonte de comportamento. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 2]
- O stack permanece Next.js App Router, React, TypeScript, Radix, Tailwind, CVA, react-hook-form, Zod e Sonner; esta story não propõe biblioteca ou backend novo. [Fonte: `docs/architecture/adr-017-identidade-visual-rh-cursos.md`, D1]
- A referência congelada não deve ser sobrescrita; uma revisão posterior aprovada cria nova versão. [Fonte: `docs/design-system/reference/identidade-rh-2026-10-08/README.md`, “Uso na implementação”]
- Auth, checkout e portais não têm cobertura integral no protótipo e exigem adaptação aprovada antes de suas stories. [Fonte: `docs/design-system/DESIGN.md`, seção 4.1]
- `/admin/paginas` permanece catálogo informativo; edição/publicação requer capacidade e contrato próprios. [Fonte: `docs/architecture/adr-017-identidade-visual-rh-cursos.md`, D6]
- O gate G0 exige decisões 22.0, contratos/arquivos/aceite e referência aprovados por produto, UX e arquitetura. [Fonte: `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`, seção 7]

### Project Structure Notes

- Documentação nova desta story deve permanecer em `docs/design-system/` e ser ligada pelas fontes canônicas existentes.
- A pasta `docs/design-system/reference/identidade-rh-2026-10-08/` é somente leitura; não editar seus arquivos para acomodar decisões posteriores.
- Não editar runtime nem os documentos da Épica 22 nesta story de decisão, salvo se uma atualização documental futura for explicitamente atribuída pelo responsável da execução.

## Testing

1. **Integridade documental:** validar links locais, headings e referências de todos os artefatos criados/alterados.
2. **Proveniência:** recalcular e conferir SHA-256 dos assets aprovados contra o manifesto/registro produzido pela story.
3. **Cobertura:** provar 31 entrypoints autorizados, 11 módulos administrativos e cinco entrypoints protegidos classificados somente como exclusão.
4. **Equivalência:** amostrar cada categoria de controle e confirmar que nenhum item `somente apresentação` aparece como capacidade real.
5. **Guarda de escopo:** conferir `git diff --name-only` e File List; falhar se qualquer path começar pelos dois prefixos da LP.
6. **Gates locais proporcionais:** executar `git diff --check` e `npm run validate-design-system`; registrar PASS/FAIL/SKIP com limite da evidência.
7. **Revisão humana:** obter aceite documentado de produto/PO, UX e arquitetura no mesmo digest/SHA.

## 🤖 CodeRabbit Integration

> **CodeRabbit Integration**: Disabled
>
> `coderabbit_integration.enabled` não está habilitado em `.aiox-core/core-config.yaml`. A validação usa revisão humana e os gates locais definidos nesta story.

## File List final

- `docs/stories/2026-10-08-epic22-story0-decisoes-marca-escopo-equivalencia.md`
- `docs/design-system/decisoes-e-equivalencia-identidade-rh.md`
- `docs/design-system/decisoes-e-equivalencia-identidade-rh.manifest.json`
- `docs/design-system/DESIGN.md`
- `docs/design-system/matriz-superficies-identidade-rh.md`
- `../outputs/implementacao-identidade-rh-2026-10-08/ux-fundacao.md`
- `../outputs/implementacao-identidade-rh-2026-10-08/arquitetura-fundacao.md`

Nenhum arquivo de runtime, API, banco, workflow, publicação ou dos dois prefixos protegidos integra esta story. O checkout já possuía uma modificação alheia no checkout da LP; ela foi preservada e não é atribuída a esta entrega.

## Definition of Done

- [x] AC1–AC7 concluídos e evidenciados.
- [x] G0 aprovado por produto/PO, UX e arquitetura no mesmo conjunto versionado e manifesto SHA-256.
- [x] Itens condicionais possuem fallback explícito; nenhuma capacidade ou fato foi inventado.
- [x] Story 22.1 recebeu paths e assets autorizados suficientes para implementação.
- [x] File List final não contém runtime nem os dois prefixos protegidos.

## Dev Agent Record

### Agent Model Used

GPT-6 (Dex, `@dev`)

### Debug Log References

- `manifest:PASS rh-identidade-g0-2026-10-08-v1 31`
- `links:PASS`
- `sha256:PASS documents=4 assets=7`
- `npm run validate-design-system` — PASS
- `git diff --check` — PASS no checkout atual; o resultado verifica whitespace, não atribui os diffs alheios à story.

### Completion Notes

- Fechado o pacote de marca com logo horizontal, marca negativa auxiliar, nome textual preservado, Open Sans 400/600/700 licenciada e ilustração de IA identificada.
- Especificadas as adaptações de auth, checkout/confirmação, aluno, instrutor e editores, incluindo responsividade, estados e foco.
- Classificados os controles demonstrativos por contrato; capacidades ausentes foram omitidas ou separadas em backlog.
- Confirmada a cobertura de 31 entrypoints e 11 módulos, com exclusão estrita da LP.
- UX, arquitetura e produto/PO aceitaram o conjunto versionado `rh-identidade-g0-2026-10-08-v1`.

### File List

- `docs/stories/2026-10-08-epic22-story0-decisoes-marca-escopo-equivalencia.md`
- `docs/design-system/decisoes-e-equivalencia-identidade-rh.md`
- `docs/design-system/decisoes-e-equivalencia-identidade-rh.manifest.json`
- `docs/design-system/DESIGN.md`
- `docs/design-system/matriz-superficies-identidade-rh.md`
- `../outputs/implementacao-identidade-rh-2026-10-08/ux-fundacao.md`
- `../outputs/implementacao-identidade-rh-2026-10-08/arquitetura-fundacao.md`

## QA Results

**PASS local / Ready for Review.** O pacote G0, manifesto, hashes, equivalência, exclusões e pareceres foram validados; o G3 integrado posterior confirmou a implementação sobre essas decisões. Não houve publicação.

## Change Log

| Data | Versão | Descrição | Autor |
|---|---:|---|---|
| 2026-10-08 | 0.1 | Story formal criada com decisões, adaptações, equivalência, G0 e exclusão estrita da LP DP do Zero. | @sm (River) |
| 2026-10-08 | 1.0 | G0 executado: pacote de marca, adaptações, matriz controle → contrato, manifesto e pareceres UX/arquitetura validados. | @dev (Dex) |
| 2026-10-08 | 1.1 | Frontmatter e QA alinhados ao G0 já concluído e ao candidato integrado. | @qa (Codex) |
