# Gate de decisão para conclusão formal em 100% — 28/10/2026

## Estado verificável antes da decisão

| Dimensão | Estado | Evidência |
| --- | ---: | --- |
| Release técnica publicada | 100% | [`release-production-2026-10-28.md`](release-production-2026-10-28.md) |
| Disposição auditável | 176 / 176 | `npm run docs:stories:index` PASS em 28/10/2026 |
| Stories `Done`/`Approved` | 151 / 176 (85,8%) | [`../stories/index.md`](../stories/index.md) |
| Review gate humano da Épica 22 | 21 stories | [`epic22-human-signoff-2026-10-27.md`](epic22-human-signoff-2026-10-27.md) |
| Stories de produto diferidas | 4 stories | decisões P1–P11 abaixo |
| Cobrança e envio reais | 0 / 2 | fora deste gate; exigem parâmetros e autorização próprios |

Este gate não autoriza cobrança, mensagem, gasto, contato externo nem alteração retroativa dos dois preços zero encontrados em produção.

## Pacote recomendado de decisões de produto

As opções abaixo transformam as recomendações já documentadas em uma autorização única e falsificável. Aprovar o pacote significa autorizar implementação, migrations aditivas, testes, PRs e publicação técnica dessas regras.

### Épica 17 — dados e conteúdo público

- **P1 — depoimentos:** criar tabela dedicada `depoimento`, sem ampliar `avaliacao`.
- **P2 — privacidade de depoimentos:** publicação somente com consentimento registrado, data do consentimento e audit log; os três depoimentos hardcoded não viram seed sem prova documental.
- **P3 — imagem do blog:** usar a imagem cadastrada nos cards públicos, com texto alternativo obrigatório quando houver imagem e fallback visual acessível quando não houver.
- **P4 — preços zero existentes:** tratar zero como herança do preço-base no runtime e preservar as duas linhas atuais sem mutação automática.

### Conteúdo público de consultoria

- **P5 — taxonomia:** schema fixo de título, subtítulo, blocos de destaque e CTAs validados.
- **P6 — histórico:** manter uma versão corrente publicada com `admin_audit_log`; versionamento editorial completo fica como evolução futura, não como dependência desta story.

### Portal do aluno

- **P7 — certificado:** emissão somente após conclusão e aprovação administrativa.
- **P8 — materiais:** Supabase Storage privado, acesso por vínculo de inscrição autorizado e URL assinada de curta duração.
- **P9 — suporte:** fila interna por inscrição, sem provedor externo e sem disparo automático.

### Portal do instrutor

- **P10 — presença:** registro por encontro/aula, com autoria, horário e correção administrativa auditada.
- **P11 — conclusão e comunicação:** comunicação interna restrita à turma; conclusão depende da regra de presença e de aprovação administrativa; nenhum e-mail ou Telegram é enviado implicitamente.

## Pacote recomendado de sign-off da Épica 22

- **S1 — identidade e superfícies:** aprovar identidade, hierarquia, navegação, conteúdo e estados representativos do pacote visual persistente.
- **S2 — acessibilidade:** aceitar Axe, teclado e reflow equivalente a 200% para este release; sessão nativa com leitor de tela e zoom fica como melhoria futura.
- **S3 — performance:** aceitar o gate técnico atual e manter LCP/INP de campo como observação pós-release.
- **S4 — fechamento:** autorizar Stories 22.0–22.20 a mudar de `Review Gate Deferred` para `Done`, preservando explicitamente os limites S2/S3.

S1–S4 elevam o índice de 151/176 para 172/176 (97,7%). P1–P11 liberam implementação das quatro stories restantes; somente depois de código, testes, migrations, revisão e publicação verdes elas podem ser promovidas a `Done`, levando o índice a 176/176 (100%).

## Resposta mínima que libera o trabalho

> Aprovo P1–P11 e S1–S4 do gate de 28/10/2026. Cobranças e envios reais permanecem não autorizados.

Qualquer ressalva pode ser registrada citando apenas o código da decisão, por exemplo: `P7: certificado automático` ou `S2: exigir sessão nativa`.

## Sequência após aprovação

1. registrar S1–S4 nas 21 stories e regenerar o índice;
2. implementar Épica 17 restante, incluindo RLS/LGPD, cards com imagem e auditoria de depoimentos;
3. implementar conteúdo de consultoria no admin e rota pública;
4. implementar os recursos do aluno com storage privado, certificado e suporte;
5. implementar operações do instrutor com presença, conclusão, materiais e comunicação interna;
6. executar lint, typecheck, unidades, banco, build, E2E, acessibilidade, segurança e revisão independente;
7. publicar por migration → Functions → frontend e repetir smokes seguros;
8. promover as quatro stories a `Done` somente com evidência completa e regenerar o índice em 176/176.
