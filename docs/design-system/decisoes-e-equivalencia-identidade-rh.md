# Decisões de marca e equivalência — Identidade RH Cursos

**Conjunto de decisão:** `rh-identidade-g0-2026-10-08-v1`
**Data:** 08/10/2026
**Status:** aprovado no G0 para iniciar a fundação técnica das Stories 22.1 e 22.2
**Escopo:** 31 entrypoints autorizados — 16 públicos/autenticação, 13 administrativos e dois portais
**Fora do escopo:** toda a campanha Departamento Pessoal do Zero

Este documento fecha a Story 22.0. Ele transforma a referência visual aprovada em decisões de marca, adaptações para superfícies ausentes e um mapa de equivalência com os contratos reais. A autorização do usuário para implementar o layout aprovado vale como aceite de produto para este conjunto. UX e arquitetura revisaram o mesmo pacote e suas evidências estão registradas na seção 10.

O protótipo continua sendo referência de composição e linguagem visual. Dados, permissões, persistência, estados e regras de negócio continuam vindo do runtime, schemas e testes da aplicação.

## 1. Precedência e versão

Em caso de conflito, usar esta ordem:

1. contrato funcional existente no runtime, schemas, APIs, RLS/RBAC e testes;
2. este conjunto G0 e o [contrato do Design System v3](DESIGN.md);
3. a [matriz de superfícies](matriz-superficies-identidade-rh.md);
4. a [referência visual congelada](reference/identidade-rh-2026-10-08/README.md);
5. o protótipo interativo apenas como apoio de inspeção.

O manifesto irmão `decisoes-e-equivalencia-identidade-rh.manifest.json` registra os hashes do documento, dos pareceres e dos assets autorizados. Uma mudança material de logo, nome, fonte, fotografia, escopo ou equivalência exige nova versão do conjunto; a referência congelada não deve ser sobrescrita.

## 2. Pacote de marca decidido

| Elemento | Decisão adotada | Arquivo autorizado e SHA-256 | Regra de uso |
|---|---|---|---|
| Lockup horizontal positivo | Adotar exatamente a arte horizontal aprovada na prévia. A assinatura visual presente no PNG, “CURSOS E TREINAMENTO EMPRESARIAL”, faz parte da arte aprovada. | `public/images/brand/logo-horizontal.png` e `outputs/prototipo-identidade-rh-2026-10-08/assets/logo.png`; `71ee070a9cfe21dd956082ffd46910aa17a53e23550dd5b83a38bbc6e1fe97c6` | É a variante principal. Não redesenhar, recompor ou reconstruir a assinatura como texto. |
| Símbolo/variante negativa | Autorizar o asset branco vertical como marca auxiliar em campo petróleo. Ele não substitui o lockup horizontal nem cria uma assinatura negativa equivalente. | `outputs/prototipo-identidade-rh-2026-10-08/assets/logo-white.png`; `a0d055c79c61c19a16d0d989bb0eedc3f50cc608d63c3a7abddfce7cff6be971` | Em posição que exija assinatura horizontal, manter o lockup positivo sobre superfície clara até existir outra variante horizontal aprovada. |
| Nome público textual | Preservar o contrato existente `RH Cursos & Soluções` em metadata, alt text e dados institucionais. | Contrato atual do runtime; nenhuma nova arte ou string é inferida do acervo. | A assinatura dentro do PNG é tratada como arte. Alterar razão social, nome público ou dados comerciais exige decisão própria. |
| Open Sans | Autorizar pesos locais 400, 600 e 700, com `display: swap` e fallback de sistema. | Regular `e64e508b2aa2880f907e470c4550980ec4c0694d103a43f36150ac3f93189bee`; Semibold `aa3b0ef53db12e3d45094030cac0e69d384e44cc5978643dd4390041cad546e2`; Bold `5894a3649b213cf5b2d673b6e7a871815fd1d120fa68a463592f27db14eae323` | Aplicar somente sob o escopo v3. Inter, Fraunces e Merriweather permanecem no baseline legado durante a migração. |
| Licença da fonte | Apache License 2.0 preservada junto dos arquivos locais. | `outputs/prototipo-identidade-rh-2026-10-08/assets/FONT-LICENSE.txt`; `283ea6cc2997a1a70da0049e09adf9317bb60ca1b51279b65196b83a69e1996b` | Copiar a licença junto dos binários. Sansation e Gotham não entram nesta iniciativa. |
| Ilustração institucional | Manter a imagem aprovada como ilustração identificada, nunca como registro de turma, depoimento ou equipe real. O runtime usa um derivado WebP sem alteração visual para reduzir transferência. | `public/images/in-company-hero-ai.webp` (runtime) / `public/images/in-company-hero-ai.png` / `assets/formacao-equipe.png` (originais); hash do original aprovado `384255fb5904a94a1f8c7f904f748cf1eafafa0ae8afd8c329875158c9abf30a` | Alt/copy devem dizer “ilustração” quando o contexto puder sugerir fotografia documental. Uma foto própria autorizada poderá substituí-la em revisão posterior. |

### 2.1 Paleta e linguagem visual

| Papel | Valor | Uso aprovado |
|---|---:|---|
| Petróleo institucional | `#052C41` | Navegação, hero institucional, cabeçalhos de trabalho e campos escuros |
| Azul de marca/ação | `#115D82` | CTA primário, link, seleção e estados acionáveis |
| Ciano de detalhe | `#00B7F1` | Foco e detalhe sobre fundo escuro; nunca texto pequeno sobre branco |
| Cinza de marca | `#909294` | Detalhe não textual e apoio visual |
| Texto secundário | `#6C6D6F` | Texto secundário sobre branco, com contraste verificado |
| Superfície gelo | `#F3F8FA` | Fundo de seção e superfície discreta |
| Branco | `#FFFFFF` | Leitura, formulários, tabelas e CTA sobre azul/petróleo |

Pares verificados no pacote: azul/branco `7,21:1`, petróleo/branco `14,55:1`, cinza secundário/branco `5,18:1`, ciano/petróleo `6,27:1`. Ciano/branco (`2,32:1`) não é par de texto normal.

Formas angulares, corte diagonal, arco e pontos cianos ficam restritos a áreas institucionais. Cards operacionais, inputs, tabelas e estados usam borda fina, raio discreto e pouca elevação. Toda UI v3 usa Open Sans; nenhuma assinatura é simulada por tipografia.

## 3. Escopo técnico e isolamento

A fundação v3 será aplicada somente em:

- `PublicLayout`, cobrindo público, checkout e confirmação de pré-inscrição;
- `BarePageShell`, cobrindo login, recuperação e confirmação de autenticação;
- `DashboardShell`, cobrindo admin, aluno e instrutor.

O contrato de isolamento é `data-rh-ui="v3"` em um wrapper abaixo dos guards e dentro de cada shell. Open Sans e os tokens v3 ficam nesse wrapper. `:root`, `html`, `body`, headings globais, `app/layout.tsx`, `app/error.tsx` e `app/global-error.tsx` não recebem a identidade v3 durante esta migração.

Dialog, Select, Popover/multiselect e drawer móvel devem portar para um host descendente do wrapper, com fallback legado fora dele. O Sonner continua único e recebe a variante v3 somente por allowlist explícita das 31 rotas; rota desconhecida e prefixo protegido usam o baseline legado.

Rollback da fundação: remover o wrapper/atributo da superfície. Sem o seletor, os tokens v3 ficam inertes e o baseline atual volta a valer sem mudança de dados, schema ou contrato.

## 4. Adaptações das superfícies não prototipadas

### 4.1 Login, recuperação e confirmação

- `BarePageShell` com Open Sans, fundo gelo/branco e lockup positivo sobre superfície clara.
- Card de `400–440 px` no desktop e largura fluida no mobile, raio discreto e elevação reservada ao overlay.
- Ordem: marca, contexto do portal, H1, instrução, campos, ação principal, recuperação/retorno.
- Preservar login por papel, `next` seguro, MFA, recuperação, alteração de senha, sessão SSR e mensagens de rede.
- `/auth/confirm` terá estados processando, sucesso/redirecionamento e erro/link inválido ou expirado, com live region.
- Foco inicial, tabulação, foco visível e retorno seguro fazem parte do aceite.
- Composição dividida com fotografia só entra quando houver mídia autorizada; a base aprovada é card sem fotografia.

### 4.2 Checkout e confirmação de pré-inscrição

- Shell público v3 e `PageIntro` curto; formulário e resumo continuam dominantes.
- Desktop usa formulário com resumo lateral; mobile posiciona o resumo antes da ação final ou em disclosure acessível.
- Turma selecionável usa controle nativo/radiogroup e somente data, modalidade, disponibilidade e preço do contrato real.
- Participante e responsável/pagador permanecem distintos conforme o formulário atual.
- Preservar consentimento, validação, falha de API, double submit, retry, loading e valores digitados após erro.
- Mensagem obrigatória: o envio é solicitação de pré-inscrição; não confirma vaga, matrícula ou cobrança.
- `/inscricao-confirmada` apresenta o recibo/contexto real disponível, ausência honesta de recibo e próxima ação. Não afirma pagamento.
- Stepper só será usado se houver etapas reais e estado persistido.

### 4.3 Portal do aluno

- Shell de trabalho v3, navegação exclusiva do papel e sem hero comercial.
- Perfil, organização e inscrições em cards/regiões compactas; tabela móvel em região rolável nomeada ou cards equivalentes sem perder campos.
- Preservar `#perfil`, `#inscricoes`, loading, erro, vazio, indisponibilidade e acesso vinculado à conta.
- Ausência de certificado, materiais ou histórico financeiro no MVP permanece explícita; o redesign não cria LMS.

### 4.4 Portal do instrutor

- Mesmo shell visual de trabalho, com links limitados ao papel.
- Perfil, especialidade, turmas atribuídas e alunos associados organizados por turma.
- Preservar `#turmas`, `#alunos`, loading, erro, vazio e negação de acesso cruzado.
- Capacidade, ocupação e status só aparecem quando o contrato fornece valores válidos.
- Presença, publicação ou comunicação não entram sem backend e permissão correspondentes.

### 4.5 Editores administrativos

- O editor de blog mantém Tiptap, conteúdo rico, links, SEO, rascunho/publicação e permissões atuais.
- Recursos genéricos mantêm todos os campos controlados, validações, upload, relações, atalhos e ações existentes.
- Abrir edição move foco para título/primeiro campo útil; Escape e fechar restauram foco ao gatilho.
- Alteração pendente ativa confirmação de descarte. Salvar mostra loading, sucesso apenas após persistência real e erro acionável sem perder entradas.
- Edição lateral é aceita somente quando houver equivalência integral com o Dialog atual; caso contrário, permanece Dialog v3.
- `/admin/paginas` continua catálogo informativo. O editor simulado do protótipo não entra.

### 4.6 Responsividade e estados

As adaptações devem ser verificadas em 1440, 768 e 375 px e a 200% de zoom. Toda unidade alterada cobre os estados aplicáveis: repouso, hover, foco visível, ativo/selecionado, disabled, loading, invalid/error, success, warning, empty e unavailable. Alvos novos ou alterados devem atingir 44 × 44 px, salvo exceção textual documentada.

## 5. Matriz controle → contrato

Classificações permitidas: `contrato existente`, `somente apresentação`, `fora do escopo` e `nova iniciativa necessária`.

| Controle/intenção da referência | Classificação | Rota/feature e origem | Ação e estados preservados | Proteção |
|---|---|---|---|---|
| Navegação pública, CTA, menu móvel e orçamento | contrato existente | `PublicLayout`, config pública, catálogo/store e formulário de orçamento | Navegar, abrir/fechar modal, enviar lead; loading/erro/sucesso e foco | smoke público, quote modal e units de leads |
| Busca/filtros de cursos e blog | contrato existente | `/cursos`, `/blog`; query params, catálogo e artigos publicados | Buscar, limpar, filtrar e contar; vazio/indisponível | units das views e jornadas públicas |
| Seleção de curso/turma e pré-inscrição | contrato existente | `/cursos/[slug]`, checkout; catálogo, classes e enrollment API | Selecionar oferta válida e enviar solicitação; inválida/fechada/lotada/erro/sucesso | checkout units/E2E focados |
| “Comprar”, pagamento ou vaga confirmada no checkout geral | somente apresentação | Não existe contrato equivalente na jornada geral | Omitir; manter CTA de pré-inscrição e mensagem de não confirmação | contrato público de pré-inscrição |
| Agenda/lista/calendário | contrato existente | `/agenda`; turmas reais | Alternar visualização e filtros; datas/modalidade/capacidade honestas | agenda runtime e jornada pública |
| Formulários In Company, Consultoria, Especialista e Contato | contrato existente | features públicas e API/store de leads | Validar, enviar, manter origem/interesse, falhar sem perder dados | units de consumidores de lead |
| Login, recuperação, confirmação e retorno `next` | contrato existente | auth SSR/APIs e rotas `/login`, `/recuperar-senha`, `/auth/confirm` | Autenticar/recuperar/confirmar/redirecionar; loading/erro/expirado | auth, login e recovery tests |
| Navegação admin por papel, drawer e bottom nav | contrato existente | `DashboardShell`, sessão/guards e configs | Navegar apenas para destinos permitidos; mobile/Escape/foco | route-auth e admin navigation units |
| KPIs, atividade e próximas turmas | contrato existente | `/admin`; modelos `dashboard-*` | Ler e seguir destinos/filtros reais; loading/vazio/indisponível | `dashboard-overview.test.ts` |
| Prioridades financeiras sugeridas no protótipo | nova iniciativa necessária | Não há regra aprovada de prioridade | Omitir do redesign base; requer fonte, cálculo e destino antes de UI | nova story de produto/dados |
| Busca global do admin | nova iniciativa necessária | Não há contrato único para todos os domínios | Omitir; buscas locais continuam | nova story com índice, permissão e destinos |
| Tabelas, busca, filtros, paginação, CSV e seleção de recursos | contrato existente | `/admin/cursos`, turmas, alunos, leads, inscrições e instrutores; resource configs/read models | Consultar, selecionar, exportar e paginar; loading/vazio/erro | resource units e E2E admin focado |
| Criar/editar/excluir recursos e uploads | contrato existente | AdminResourcePage, form fields, APIs e schemas | Validar e persistir; dirty state, saving, error, success e foco | form validation/API/resource tests |
| Edição lateral genérica | somente apresentação | Protótipo usa painel, runtime usa Dialog | Só adotar por equivalência completa; não é capacidade nova | teste de campos, persistência, descarte e foco |
| Funil de leads | contrato existente condicionado | `/admin/leads`; estágios reais e read model existente | Outra visualização dos mesmos leads; seleção/filtros preservados | comparar contagem/IDs com tabela |
| Notas livres, envio e ações comerciais do funil | nova iniciativa necessária | Sem contrato aprovado para toda ação demonstrada | Omitir; timeline mostra apenas eventos reais | nova story/API/RBAC/auditoria |
| Timeline de leads | contrato existente | `features/admin/leads/timeline/` | Ler eventos reais, loading/vazio/erro | units `lead-timeline-*` |
| Matrícula e pagamento | contrato existente e conceitos distintos | `/admin/inscricoes`; enrollment/read models | Editar/ler cada status conforme schema; nenhum estado derivado por aparência | contrato enrollment/API/tests |
| Processo da RH, seleção de etapa | contrato existente informativo | `/admin/processo`; arquivo `processo-rh.ts` | Navegar/consultar etapa; seleção não conclui processo nem libera oferta | unit da página de processo |
| Blog, criar/editar/salvar/publicar | contrato existente | `/admin/blog`, `/novo`, `/[id]/editar`; APIs e Tiptap | Buscar, editar, salvar rascunho/publicar conforme permissão; falha preserva conteúdo | admin blog/editor/content tests |
| Edição/publicação em `/admin/paginas` | somente apresentação | Runtime é catálogo informativo | Omitir controles de edição; manter leitura | admin-pages unit |
| Configurações e preferências | contrato existente | `/admin/configuracoes`; modelo e persistência atuais | Alterar/salvar apenas opções reais; loading/error/success | settings unit |
| Portal aluno: perfil e inscrições | contrato existente | `/aluno`; `portal-data.ts` e conta autenticada | Ler dados vinculados; loading/erro/vazio | auth/portal fixtures controladas |
| Portal instrutor: perfil, turmas e alunos | contrato existente | `/instrutor`; `portal-data.ts` e papel autenticado | Ler vínculos; loading/erro/vazio/negação cruzada | auth/portal fixtures controladas |
| Certificados, presença, materiais, financeiro e mensagens dos portais | fora do escopo | Não integram o MVP atual | Não renderizar como ação disponível | backlog próprio se priorizado |
| Conteúdo, checkout e estados da LP Departamento Pessoal do Zero | fora do escopo | Prefixos protegidos da seção 8 | Nenhuma alteração, leitura de inventário, captura ou teste nesta iniciativa | guarda estática de escopo |

Regra de domínio: solicitação de pré-inscrição, matrícula, pagamento, realização de turma e seleção de uma etapa do Processo da RH são fatos independentes. Nenhuma cor, posição, badge ou clique pode promover um fato ao seguinte.

## 6. Cobertura das 31 superfícies

### 6.1 Públicas e autenticação — 16

`/`, `/cursos`, `/cursos/[slug]`, `/cursos/[slug]/checkout`, `/inscricao-confirmada`, `/agenda`, `/in-company`, `/consultoria`, `/falar-com-especialista`, `/sobre`, `/blog`, `/blog/[slug]`, `/contato`, `/login`, `/recuperar-senha`, `/auth/confirm`.

### 6.2 Administração — 13 entrypoints, 11 módulos

`/admin`, `/admin/cursos`, `/admin/turmas`, `/admin/alunos`, `/admin/leads`, `/admin/inscricoes`, `/admin/instrutores`, `/admin/processo`, `/admin/blog`, `/admin/blog/novo`, `/admin/blog/[id]/editar`, `/admin/paginas`, `/admin/configuracoes`.

Os 11 módulos são Visão geral, Cursos, Turmas, Alunos, Leads, Pré-inscrições e matrículas, Instrutores, Processo da RH, Blog, Páginas e Configurações. Novo/editar artigo são entrypoints adicionais do módulo Blog.

### 6.3 Portais — 2

`/aluno` e `/instrutor`.

Datas, preços, vagas, endereços, contatos, depoimentos, instrutores e conteúdo comercial devem vir de fontes operacionais. Nenhum array, nome, número, status ou copy demonstrativa do protótipo é aprovado como dado de produção por este documento.

## 7. Matriz de preservação por módulo administrativo

| Módulo | Campos/dados | Ações e estados que devem permanecer |
|---|---|---|
| Visão geral | KPIs, origem, atividade, próximas turmas | destinos/filtros corretos; loading, vazio e indisponível |
| Cursos | título, slug, categoria, ementa, módulos, mídia e publicação | busca, filtros, seleção, CSV, paginação, criar, editar, excluir, upload |
| Turmas | curso, instrutor, modalidade, agenda, datas, capacidade e ocupação válidas | CRUD, vínculos, filtros; capacidade indefinida não vira lotação |
| Alunos | perfil, dados privados e matrículas vinculadas | busca, consulta, CRUD, validação e persistência |
| Leads | origem, estágio, contato, interesse e timeline real | tabela/funil equivalente, busca, filtros e transições autorizadas |
| Pré-inscrições e matrículas | participante, pagador/responsável, turma, matrícula e pagamento independentes | leitura/edição conforme contrato, contexto protegido e persistência real |
| Instrutores | perfil, especialidade, status, disponibilidade e vínculos | busca, CRUD e relações atuais |
| Processo da RH | etapas, responsáveis, links e query params | consulta e seleção informativa, sem registrar conclusão |
| Blog | título, slug, categoria, autor, conteúdo rico, links, SEO e status | busca, criar, editar, prévia, salvar rascunho/publicar e erro sem perda |
| Páginas | catálogo de rotas/capacidades existentes | somente leitura no redesign base |
| Configurações | dados, preferências e alertas existentes | validação, salvar, loading, erro e sucesso após persistência |

## 8. Exclusão protegida

Estão integralmente fora da Épica 22:

- `src/features/public/landing-pages/departamento-pessoal-do-zero/`
- `app/lp/departamento-pessoal-do-zero/`

Nenhum arquivo desses prefixos pode ser lido para inventário de consumidor, alterado, migrado, refatorado, tokenizado ou incluído em fixture, Axe, Playwright, screenshot, baseline ou snapshot desta iniciativa. Os cinco entrypoints são registrados apenas como limite conhecido.

Mudanças globais com efeito potencial sobre a campanha bloqueiam a execução. A fundação não muda `:root`, `html`, `body`, headings globais ou root layout. O checkout já continha, antes desta story, uma modificação alheia em arquivo protegido; ela deve ser preservada e não faz parte deste File List nem da evidência da Épica 22.

## 9. Backlog separado e omissões deliberadas

Exigem iniciativa própria antes de aparecer como capacidade real:

- busca global administrativa;
- priorização financeira e regras novas de dashboard;
- notas, mensagens e ações comerciais novas em leads;
- CMS editável em `/admin/paginas`;
- certificado, presença, materiais, financeiro ou mensagens nos portais;
- pagamento no checkout público geral;
- foto institucional documental ou novo lockup negativo horizontal;
- qualquer alteração da LP protegida.

Esses itens não bloqueiam a fundação visual porque possuem tratamento definido: omitir, preservar o contrato atual ou substituir futuramente por asset aprovado.

## 10. Gate G0 e aceite do mesmo conjunto

| Papel | Responsável/evidência | Aceite | Pendências e consequência |
|---|---|---|---|
| Produto/PO | Pedro Augusto; aprovação do protótipo e ordem explícita de implementar todo o plano em 08/10/2026 | `rh-identidade-g0-2026-10-08-v1` aprovado | Alteração de fatos comerciais ou escopo continua exigindo decisão própria. |
| UX | Parecer `outputs/implementacao-identidade-rh-2026-10-08/ux-fundacao.md`, SHA-256 `fb2c33c2bd21978c01332e5f15229f582b52e6d2d84b0f9a2a05095102e8d96c` | Direção, tokens, adaptações, estados, responsividade e a11y aprováveis conforme este documento | Foto permanece ilustração identificada; variante negativa horizontal pode entrar em revisão futura. |
| Arquitetura | Parecer `outputs/implementacao-identidade-rh-2026-10-08/arquitetura-fundacao.md`; hash registrado no manifesto irmão | Wrapper v3, fonte local, portal host, Sonner único por allowlist, tokens escopados e aliases preservados aprovados | Mudança global, portal no body, segundo Toaster ou auditoria da LP bloqueiam G1. |

**Resultado G0:** `PASS`. Stories 22.1 e 22.2 podem iniciar. Não há pendência que impeça a fundação; itens condicionais têm fallback definido e não serão apresentados como capacidade ou fato real.

## 11. Critérios de verificação deste registro

- conferir os hashes dos assets e pareceres com `shasum -a 256`;
- validar 16 + 13 + 2 entrypoints e 11 módulos contra a matriz canônica;
- confirmar que toda proposta sem contrato está omitida ou no backlog separado;
- validar links Markdown e o manifesto irmão;
- executar `npm run validate-design-system` e `git diff --check` como gates locais proporcionais;
- verificar o File List desta story, sem atribuir diffs alheios do checkout à Épica 22.
