-- Novas mensagens para as próximas rodadas automáticas de vendas.
-- As campanhas anteriores são preservadas e as novas nascem desabilitadas.

begin;
with inserted_campaign as (
  insert into public.sales_reactivation_campaign (
    campaign_key, version, status, content_status, policy_version,
    template_version, permission_purpose, timezone, sender_email,
    reply_to_email, approved_at, approved_by
  ) values (
    'reactivation-v2', 1, 'DISABLED', 'APPROVED',
    'reactivation-policy-v1', 'reactivation-v2-approved-1',
    'COMMERCIAL_REACTIVATION', 'America/Sao_Paulo',
    'pedro@rhcursos.com.br', 'pedro@rhcursos.com.br', now(),
    'controller-pedro-2026-09-23'
  ) on conflict (campaign_key, version) do nothing
  returning id
), campaign as (
  select id from inserted_campaign
  union all
  select id
  from public.sales_reactivation_campaign
  where campaign_key = 'reactivation-v2' and version = 1
  limit 1
), messages(step_index, delay_days, subject_template, body_text_template) as (
  values
    (
      0::smallint,
      0::smallint,
      '{{firstName}}, ainda faz sentido avançar com {{courseTitle}}?',
      E'Olá, {{firstName}}.\n\nConversamos sobre {{courseTitle}}, mas não avançamos naquele momento. Antes de encerrar esse assunto, quero confirmar se o tema continua entre as prioridades da sua equipe.\n\nSe o cenário mudou, ajusto a recomendação. Se deixou de ser prioridade, também está tudo certo. Faz sentido retomarmos em uma conversa de 15 minutos?\n\nPara não receber novos contatos, use {{unsubscribeUrl}}.'
    ),
    (
      1::smallint,
      5::smallint,
      '{{firstName}}, o que falta para avançarmos com {{courseTitle}}?',
      E'Olá, {{firstName}}.\n\nPara eu direcionar corretamente o próximo passo sobre {{courseTitle}}, preciso entender se o tema está em análise, aguardando orçamento ou fora das prioridades.\n\nSe houver alguma restrição de formato, conteúdo ou investimento, responda a este e-mail. Podemos alinhar o cenário em 15 minutos?\n\nPara não receber novos contatos, use {{unsubscribeUrl}}.'
    ),
    (
      2::smallint,
      10::smallint,
      '{{courseTitle}}: retomamos ou encerro por aqui?',
      E'Olá, {{firstName}}.\n\nEste é o último contato desta sequência sobre {{courseTitle}}. Se o tema ainda fizer sentido, responda a este e-mail e eu preparo o próximo passo. Se não for prioridade, basta me sinalizar e encerro o acompanhamento.\n\nPara não receber novos contatos, use {{unsubscribeUrl}}.'
    )
)
insert into public.sales_reactivation_campaign_step (
  campaign_id, step_index, delay_days, subject_template, body_text_template,
  template_hash
)
select
  campaign.id,
  messages.step_index,
  messages.delay_days,
  messages.subject_template,
  messages.body_text_template,
  encode(extensions.digest(
    messages.subject_template || E'\n' || messages.body_text_template,
    'sha256'
  ), 'hex')
from campaign
cross join messages
on conflict (campaign_id, step_index) do nothing;
insert into public.sales_reactivation_campaign_course (campaign_id, course_title)
select campaign.id, allowed.course_title
from public.sales_reactivation_campaign campaign
cross join (values
  ('Curso Prático de Atualização do eSocial: Novo Leiaute 1.3 para Órgãos Públicos'),
  ('Auditoria da Folha de Pagamento'),
  ('Inteligência Artificial na Execução Orçamentária')
) as allowed(course_title)
where campaign.campaign_key = 'reactivation-v2' and campaign.version = 1
on conflict (campaign_id, course_title) do nothing;
with inserted_campaign as (
  insert into public.sales_reactivation_campaign (
    campaign_key, version, status, content_status, policy_version,
    template_version, permission_purpose, timezone, sender_email,
    reply_to_email, approved_at, approved_by
  ) values (
    'prospecting-v2', 1, 'DISABLED', 'APPROVED',
    'prospecting-policy-v1', 'prospecting-v2-approved-1',
    'COMMERCIAL_PROSPECTING', 'America/Sao_Paulo',
    'pedro@rhcursos.com.br', 'pedro@rhcursos.com.br', now(),
    'controller-pedro-2026-09-23'
  ) on conflict (campaign_key, version) do nothing
  returning id
), campaign as (
  select id from inserted_campaign
  union all
  select id
  from public.sales_reactivation_campaign
  where campaign_key = 'prospecting-v2' and version = 1
  limit 1
), message as (
  select
    0::smallint as step_index,
    0::smallint as delay_days,
    '{{firstName}}, capacitação só conta quando muda a rotina'::varchar as subject_template,
    E'Olá, {{firstName}}.\n\nUm plano de capacitação pode prever dezenas de cursos e ainda produzir pouco impacto. O resultado aparece quando o aprendizado muda decisões, processos e a atuação das equipes.\n\nA RH Cursos atua há 19 anos na capacitação do setor público. Neste momento, temos três programas nacionais: Curso Prático de Atualização do eSocial: Novo Leiaute 1.3 para Órgãos Públicos; Auditoria da Folha de Pagamento; e Inteligência Artificial na Execução Orçamentária.\n\nSe um desses temas estiver entre as prioridades da sua equipe, responda a este e-mail. Eu envio datas, programa e investimento para avaliação.\n\nEste contato utiliza dados fornecidos à RH Cursos ou disponíveis em fonte pública profissional. Para consultar, corrigir ou excluir seus dados, responda a este e-mail. Para não receber novos contatos, use {{unsubscribeUrl}}.'::text as body_text_template
)
insert into public.sales_reactivation_campaign_step (
  campaign_id, step_index, delay_days, subject_template, body_text_template,
  template_hash
)
select
  campaign.id,
  message.step_index,
  message.delay_days,
  message.subject_template,
  message.body_text_template,
  encode(extensions.digest(
    message.subject_template || E'\n' || message.body_text_template,
    'sha256'
  ), 'hex')
from campaign
cross join message
on conflict (campaign_id, step_index) do nothing;
insert into public.sales_reactivation_campaign_course (campaign_id, course_title)
select campaign.id, 'Gestão de Pessoas'
from public.sales_reactivation_campaign campaign
where campaign.campaign_key = 'prospecting-v2' and campaign.version = 1
on conflict (campaign_id, course_title) do nothing;
commit
