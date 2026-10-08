# ADR-017 — Identidade visual RH Cursos no site, admin e portais

**Data:** 08/10/2026. **Status:** aceito como direção de planejamento; implementação pendente por story. **Escopo desta entrega:** documentação e plano.

## Contexto

O usuário aprovou visualmente as prévias pública e administrativa baseadas nos impressos RH Cursos e solicitou o plano de implementação, a atualização dos documentos do front e a exclusão de documentos sem uso. A aplicação tem contratos e testes de um baseline anterior. A mudança precisa aproximar todas as superfícies da marca sem converter a demonstração estática em um novo sistema de produção paralelo.

Fontes: [referência aprovada](../design-system/reference/identidade-rh-2026-10-08/README.md), [contrato visual](../design-system/DESIGN.md), código em `app/`, `src/features/`, `src/views/` e decisões estruturais do [ADR-014](adr-014-redesign-trust-keith.md). Valores de marca foram amostrados dos materiais; não são especificações extraídas de um manual oficial.

## Decisões

### D1 — Evoluir a identidade preservando o stack

Manter Next.js App Router, React, TypeScript, Radix, Tailwind, CVA, react-hook-form, Zod e Sonner. Manter SSR, APIs, RBAC, RLS, fluxos comerciais e URLs existentes. Mantine/Emotion não voltam ao runtime. Não há migração de framework motivada pelo layout.

### D2 — Um sistema, composições adequadas ao uso

Site público: espaço para leitura, cursos e serviços, CTA de curso/equipe e uso pontual de fotografia em corte angular. Admin: sidebar petróleo, tabelas claras, filtros, prioridades e edição lateral. Autenticação e portais: mesmos componentes, com hierarquia adequada à tarefa. Ciano sinaliza e decora; não é fundo de texto branco pequeno.

### D3 — Contrato alvo separado do estado implementado

O [DESIGN v3](../design-system/DESIGN.md) é o contrato do alvo. Os valores atuais de `tokens.css`, as APIs dos componentes e os contratos de dados continuam sendo a fonte de verdade do runtime até migração validada. As capturas de 08/10 são a referência visual aprovada; os canvases antigos permanecem baseline legado de testes.

### D4 — Migração com escopo e compatibilidade

A primeira story de tokens deve criar ou validar um escopo visual explícito, por exemplo `[data-rh-ui="v3"]`, em shells autorizados. Mapear os aliases atuais `--tk-*`, `--rh-*`, `--m3-*` e demais variáveis por consumidor. Não substituir todos os valores em `:root` antes da análise de impacto.

Popovers, dialogs, menus e toasts renderizados por portal precisam de container ou herança de escopo documentados: estar fora do wrapper pode fazer a superfície usar o tema legado. A solução será implementada e verificada na fundação; este ADR não declara um container novo já existente.

A LP DP do Zero e suas rotas relacionadas continuam excluídas. Não percorrer, alterar, migrar, criar fixture ou capturar baseline desses diretórios nesta frente. Mudança global com impacto indireto exige decisão de escopo e story específica; preferir isolar os novos valores nas superfícies autorizadas.

### D5 — Fontes e marca com proveniência

Open Sans local é o alvo, com licença do acervo e pesos necessários revisados na fundação. Não substituir as fontes do root layout de uma vez. Preservar o símbolo do logo; consolidar a assinatura institucional divergente antes da aplicação definitiva. A imagem de IA do protótipo é ilustrativa: fotografia real exige arquivo autorizado, ou uso ilustrativo claramente identificado.

### D6 — Paridade funcional antes de novos comportamentos

Não promover arrays fictícios, formulários locais nem status simulados para dados reais. Preservar todos os campos, validações, mensagens de erro, contratos de inscrição e permissões. Funil de leads, busca global, prioridades, editor lateral e eventual edição de `/admin/paginas` precisam de critérios próprios; o catálogo de páginas hoje não constitui um CMS editável. Layout aprovado não autoriza criar APIs ou novos poderes administrativos implicitamente.

Matrícula, recebimento e realização da turma permanecem distintos. Processo da RH continua guia de consulta. Publicação, mensagens e deploy continuam ações próprias, separadas da edição visual.

### D7 — Fidelidade por versão e evidência

Substituir a referência de avaliação por superfície conforme a migração. Manter o baseline legado para detectar regressão até o harness novo e seus snapshots estarem aceitos. Não reinterpretar sign-offs antigos como aprovação do layout novo. Alterar specs geradas somente através do gerador ou transformar sua responsabilidade explicitamente, com reprodução verificável.

### D8 — Remoções documentais restritas ao que não tem consumidor

Remover agora apenas o export redundante `docs/design-system/RH Cursos Home.html` e a regra exportada `_adherence.oxlintrc.json`, após busca de referências e backup documental. A fonte Home `.dc.html`, os demais canvases, seus bundles/manifests e as referências do harness permanecem. Justificativa e hashes ficam no [registro documental](../design-system/registro-documental-2026-10.md).

## Relação com ADR-014

D1–D4 e D8 do ADR-014 mantêm o stack e a composição reutilizável. D5, D6, D7 e os limites históricos de redesign administrativo recebem este sucessor para o novo ciclo: identidade, fontes, escopo e referência de fidelidade serão migrados pelas stories da Épica 22. O registro de julho não é reescrito para parecer que o layout atual já foi substituído.

## Consequências

- O plano cobre todas as superfícies autorizadas, incluindo as que não têm protótipo: autenticação, recuperação, checkout e portais.
- A documentação tem uma fonte normativa e um mapa do runtime, com rastreabilidade de remoções.
- A migração exige validar componentes compartilhados, portais e aliases antes de mudanças globais.
- Os testes e consumidores existentes continuam operacionais durante a transição.
- Esta decisão não implementa layout nem autoriza publicação ou envio comercial.

## Execução

Ver [plano](plano-implementacao-identidade-rh-2026-10.md), [Épica 22](../epics/epic-22-identidade-rh-publico-admin-portais.md) e [matriz](../design-system/matriz-superficies-identidade-rh.md). O aceite de cada fase exige evidência de código, testes, visual e contratos na story correspondente.
