# Revisão de interface — identidade RH Cursos

Atualizada em 08/10/2026. Aplicar por story da [Épica 22](../epics/epic-22-identidade-rh-publico-admin-portais.md), conforme [DESIGN v3](../design-system/DESIGN.md), [matriz](../design-system/matriz-superficies-identidade-rh.md) e [plano](../architecture/plano-implementacao-identidade-rh-2026-10.md). A lista não comprova conformidade do runtime por si só.

## Escopo e referência

- [ ] Rota/consumidores e referência visual identificados na story.
- [ ] LP DP do Zero excluída de auditoria, fixtures e captura nesta frente.
- [ ] Escopo de tokens/fontes inclui dialogs, popovers, menus e toasts por portal.
- [ ] Nenhum alias/API/estado de domínio removido implicitamente.
- [ ] Dados operacionais reais do ambiente controlado; demonstração não é fonte comercial.

## Marca e legibilidade

- [ ] Logo/assinatura/fonte/licença e mídia têm proveniência.
- [ ] Paleta e papéis do DESIGN v3 aplicados com tokens semânticos.
- [ ] Petróleo/azul/ciano têm contraste validado; ciano não recebe texto branco pequeno.
- [ ] Informação principal legível; tamanhos menores de metadados não substituem corpo funcional.
- [ ] Títulos longos, valores, labels e zoom não truncam informação.
- [ ] Site e admin compartilham a marca, com hierarquia adequada às respectivas tarefas.

## Interação e acessibilidade

- [ ] Labels persistentes; hint/erro associados por `aria-describedby` e `aria-invalid`.
- [ ] Foco visível, ordem de teclado, skip link e nomes de botões de ícone.
- [ ] Modal/drawer têm foco contido, Escape e restauração ao acionador.
- [ ] Tabelas e funil rolam em região própria sem alargar a página; teclado tem acesso.
- [ ] Filtros, busca, contagem, paginação e estado vazio comunicam o resultado.
- [ ] Loading, falha, retry e sucesso representam resposta real e preservam campos quando necessário.
- [ ] Ações novas/alteradas respeitam alvos de toque do contrato ou exceção documentada.
- [ ] Estados não dependem apenas de cor; gráficos têm resumo textual útil.
- [ ] `prefers-reduced-motion`, alt e sanitização de conteúdo preservados.
- [ ] Revisão manual de teclado/leitura assistiva e reflow complementar ao Axe.

## Contratos e jornadas

- [ ] URLs, metadados, SSR, canonical, JSON-LD, sitemap e links preservados.
- [ ] Permissões por papel validadas no servidor/API; menu não substitui RBAC.
- [ ] Catálogo e agenda distinguem curso/edição e usam disponibilidade real.
- [ ] Matrícula, pagamento e confirmação de turma permanecem separados.
- [ ] Processo da RH continua consulta; páginas informativas não viram CMS sem contrato.
- [ ] Campos e ações dos CRUDs reais conferidos, incluindo erro de persistência e edição pendente.

## Evidência

- [ ] Visual revisado em 375/768/1440px e zoom; adaptação aceita por UX/produto.
- [ ] Testes relevantes de jornada, contratos e a11y passam no mesmo código da captura.
- [ ] Lint, typecheck, build e demais gates aplicáveis registrados, sem omitir SKIP/falhas.
- [ ] Baseline/snapshot atualizado apenas após comparação e decisão explícita.
- [ ] File List, resultados e status da story atualizados; matriz/documentação coerentes.
- [ ] Release e reversão são avaliados separadamente, conforme gates G4/G5 do plano.
