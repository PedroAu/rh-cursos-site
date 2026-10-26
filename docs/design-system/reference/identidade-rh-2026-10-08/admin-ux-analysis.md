# Admin RH Cursos — análise UX para protótipo

08/10/2026. Escopo: análise local do admin e proposta de demonstração independente; sem leitura de dados operacionais ou credenciais. Skill ECC frontend-design-direction aplicada no mesmo trabalho.

## Direção operacional

O admin usa a mesma identidade azul petróleo/ciano, Open Sans e geometria discreta dos impressos, com densidade apropriada a trabalho diário. Sidebar petróleo; páginas gelo; tabelas brancas; ativo com traço ciano; estados com texto e cor. Sem fotografia ou hero de marketing. Título 26–30px, corpo/controles 14–16px, números tabulares, bordas claras, linhas de tabela de 52–64px. Separar ações primárias de ações perigosas.

Desktop: sidebar 232–248px, topbar compacta, conteúdo amplo. Mobile: menu com rótulos, título/ação empilhados, filtros com quebra, tabelas em área de rolagem própria; impedir rolagem horizontal da página. Drawer/modal de edição não pode ocultar salvar/cancelar. Cabeçalho persistente “Prévia administrativa · dados fictícios” e acesso “Ver site”.

## Estrutura comprovada no projeto

Fonte: `src/features/admin-shell/config/admin-navigation.ts`.

- Visão geral.
- Gestão: Cursos, Turmas, Alunos, Leads, Pré-inscrições e matrículas, Instrutores, Processo da RH.
- Conteúdo: Blog, Páginas.
- Sistema: Configurações.

Manter os nomes e grupos reconhecíveis. O rótulo longo de matrículas pode quebrar em duas linhas; não reduzir tudo a ícones. Badge de leads novos já existe na sidebar. As ações de notificações/ajuda da topbar real estão desabilitadas; não criar uma central aparentemente integrada no protótipo.

## Dashboard

Fontes: `src/features/admin/dashboard/admin-dashboard-page.tsx`, `model/dashboard-overview.ts`, `model/dashboard-activity.ts`.

O dashboard atual apresenta quatro indicadores: matrículas no mês, leads recebidos em 30 dias, turmas abertas e ocupação média. Abaixo: leads recentes com filtro de origem; próximas turmas; distribuição por origem; conclusão/confirmação/conversão. Há atalhos para Processo da RH, Ver site, Novo curso e Nova turma.

No protótipo, manter quatro KPIs compactos e oferecer ações com destino útil. Prioridade de leitura: **o que precisa de atenção → contatos → próximas turmas**. Uma faixa “Prioridades de hoje” pode conter três exemplos sintéticos: pré-inscrições aguardando análise, leads novos e turmas próximas com capacidade a conferir. Cada item deve abrir o filtro correspondente. Essa faixa é uma proposta de melhoria UX, não uma funcionalidade comprovada da aplicação.

KPIs fictícios precisam ser coerentes com a base demonstrativa, não números independentes decorativos. Ocupação deve usar `vagas preenchidas / capacidade`, excluindo capacidade zero. Leads recebidos e leads com status Novo são medidas diferentes. Evitar usar o volume total de inscrições como se fossem matrículas confirmadas: o código atual do KPI mensal conta todos os registros criados no mês. Para a demonstração, definir o indicador explicitamente ou calcular apenas Confirmada/Concluída.

Não mostrar “Pagamento aprovado” como consequência automática de status Confirmada. O helper de atividades atual faz essa associação, mas ela não prova recebimento bancário. No protótipo usar “Matrícula confirmada” ou registro de pagamento inteiramente fictício e explicitamente separado.

## Cursos

Fonte: `src/lib/admin-resource-configs.tsx`, caso `courses` e `src/views/admin/AdminResourcePage.tsx`.

Lista com busca, categoria/trilha, modalidade, carga horária, turmas ativas e status. Ação “Novo curso”; linha abre detalhe ou edição. Formulário dividido: identificação, conteúdo, oferta. Campos reais incluem título, trilha, modalidades, nível, status, destaque, carga, preço base, imagem, público, categorias, descrição, objetivos, benefícios e módulos.

O protótipo deve demonstrar criar/editar ao menos nome, área, carga, modalidade e status. Editar programa em painel próprio se couber. Status Ativo/Destaque torna curso público no modelo existente; mudar status é uma ação relevante. Salvar localmente deve informar “Alteração salva nesta demonstração”, sem supor publicação no site.

## Turmas

Fonte: `src/lib/admin-resource-configs.tsx`, caso `classes`.

Lista: curso/turma, datas, modalidade, ocupação, instrutor e status. Campos: curso, início/fim, horário, modalidade, capacidade, preenchimento manual, preço, status, instrutor e local. Estados existentes: Inscrições abertas, Poucas vagas, Em breve, Encerrada.

Jornada essencial: “Nova turma” → escolher curso → definir datas/capacidade → salvar em base local → ver linha nova. O curso é um programa; a turma é uma edição. No detalhe, apresentar ocupação e próxima decisão como informação; evitar um botão que implique confirmação automática da realização. Capacidade desconhecida deve dizer “Não definida”, nunca “Esgotada”.

## Pré-inscrições e matrículas

Fonte: `src/lib/admin-resource-configs.tsx`, caso `enrollments`.

Tabela real: aluno, turma, data de inscrição, método de pagamento, valor, tipo e status. Tipos: Pessoa física, Empresa, Órgão público. Métodos: Pix, Cartão, Boleto, Empenho. Status: Pendente, Aguardando pagamento, Confirmada, Cancelada, Concluída. Edição real permite mudar status com dados de contexto em leitura; não é um formulário amplo de alteração de aluno.

Protótipo: buscar nome/curso, filtrar status, abrir contexto, mudar status local, fechar e observar tabela/KPI atualizado. Organização pagadora e participante devem aparecer separados. Método de pagamento não equivale a pagamento recebido. Não criar botão de cobrança, envio automático ou integração financeira.

## Leads

Fontes: caso `leads` em `src/lib/admin-resource-configs.tsx`; `src/features/admin/leads/timeline/types.ts`.

Busca, filtros de origem e status; nome/organização, contato, origem, interesse, recebido, status. Tipos comerciais: Curso, In Company, Consultoria, Newsletter, Orçamento, Contato. Status: Novo, Em atendimento, Proposta enviada, Convertido, Perdido. Perfil inclui objetivo, tema, modalidade e tamanho da equipe.

Protótipo: abrir contato fictício → ler contexto → mudar Novo para Em atendimento → ver badge/sidebar/indicador reduzirem. Timeline do projeto contém eventos de e-mail (enviado, entregue, aberto, clicado, resposta, falha, reclamação, descadastro), não um sistema geral de tarefas. Se mostrar atividades demonstrativas, rotular como exemplos e não inventar a capacidade de enviar mensagens. Histórico local de alteração de status pode ser uma proposta, claramente distinta da timeline atual.

## Conteúdo

Fontes: `src/features/admin/blog/admin-blog-page.tsx`, `admin-blog-editor.tsx`; `src/features/admin/pages/`.

Blog existente: Rascunho, Em revisão, Agendado, Publicado, Arquivado; busca por título/autor/categoria. Editor tem título, resumo, corpo, categoria, autor, imagem/alt, tags, curso relacionado, leitura e SEO. Ações: salvar, prévia, enviar para revisão, agendar, publicar, arquivar e restaurar.

Demonstrar editar rascunho e prévia; transição local para Em revisão é suficiente para expressar fluxo editorial. Se “Publicar” existir, usar confirmação concreta “Simular publicação” e feedback de alteração apenas local. Não ligar ao site público ou datas de agendamento real. Páginas institucionais podem aparecer como lista de edição e prévia; sem inventar recursos de CMS ausentes.

## Processo da RH

Fontes: `src/features/admin/processo/processo-rh.ts` e `admin-process-page.tsx`.

É um guia de consulta de oito etapas, não um quadro que registra execução de cada turma:

1. Identificar demanda.
2. Estruturar o curso.
3. Validar a conta.
4. Abrir inscrições.
5. Acompanhar as vendas.
6. Confirmar a turma.
7. Preparar e dar as aulas.
8. Encerrar e melhorar.

Seletor vertical de etapas com número, resumo e estado ativo; painel com responsáveis, atividades, entrega esperada, checkpoint e links para módulos relacionados. Escolher uma etapa deve trocar conteúdo; não gravar progresso operacional, publicar oferta nem confirmar turma. Essa distinção está explícita no módulo atual.

Os checkpoints exigem revisão técnica, financeira e operacional e distinguem interesse, matrícula, pagamento e decisão de realização. Preservar esses conceitos nos rótulos. Evitar um kanban com porcentagens de execução inventadas.

## Amostra e navegação de demonstração

Base totalmente sintética, identificadores DEMO, nomes como “Participante 01”, organizações como “Organização exemplo A”, e-mails `participante01@example.com`. Nenhum CPF real, contato pessoal, lead operacional ou credencial. Nomes de cursos institucionais podem ser os já usados no protótipo público; turmas, datas, capacidade e pessoas são fictícios e devem ser identificados como tal.

Jornadas verificáveis:

1. Dashboard → leads novos → abrir lead → atualizar estágio → retornar e verificar resumo.
2. Dashboard → nova turma → preencher → salvar local → filtrar/listar nova turma.
3. Matrículas → filtro Aguardando pagamento → detalhe → mudança local de status.
4. Cursos → buscar Auditoria → editar conteúdo local → visualizar retorno na lista.
5. Blog → editar rascunho → prévia → simular envio para revisão.
6. Processo → selecionar “Confirmar a turma” → ler checkpoint → abrir Turmas.

Exportação pode gerar arquivo contendo apenas a amostra sintética. Se não for implementada, não deixar botão parecer operativo. Salvar em memória ou localStorage permite revisão; incluir “Restaurar demonstração” para retomar a base inicial. Essa persistência local é comportamento do protótipo, sem indicar conexão à aplicação.

## Limites

Análise de código local, sem execução do admin real, autenticação, Supabase, dados de clientes ou verificação operacional. O redesign é uma demonstração visual/interativa; não fornece permissões, auditoria de produção, integrações nem controles financeiros reais. Nenhum arquivo da aplicação foi modificado.
