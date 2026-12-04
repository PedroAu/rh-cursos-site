-- Guarda a origem informada pelo link, vinculada à turma efetiva.
begin;
set local lock_timeout = '5s';

alter table public.inscricao add column if not exists origem_campanha jsonb;
comment on column public.inscricao.origem_campanha is
  'Origem UTM da pré-inscrição. Ausente em fluxos sem rastreamento e registros anteriores.';

create or replace function public.registrar_inscricao_publica_com_origem(
  p_nome_completo varchar,
  p_email varchar,
  p_cpf varchar,
  p_telefone varchar,
  p_cargo varchar,
  p_orgao varchar,
  p_tipo_aluno public.tipo_aluno,
  p_turma_id varchar,
  p_tipo_inscricao varchar,
  p_forma_pagamento public.forma_pagamento,
  p_observacoes text,
  p_atribuicao jsonb
)
returns varchar
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  v_confirmacao varchar;
  v_atribuicao jsonb;
  v_captura timestamptz;
begin
  if jsonb_typeof(p_atribuicao) = 'object'
    and p_atribuicao ->> 'classId' = p_turma_id
    and jsonb_typeof(p_atribuicao -> 'classId') = 'string'
    and jsonb_typeof(p_atribuicao -> 'utm_campaign') = 'string'
    and jsonb_typeof(p_atribuicao -> 'utm_source') = 'string'
    and jsonb_typeof(p_atribuicao -> 'utm_medium') = 'string'
    and jsonb_typeof(p_atribuicao -> 'utm_content') = 'string'
    and p_atribuicao ->> 'utm_campaign' ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'
    and p_atribuicao ->> 'utm_source' in
      ('site','blog','linkedin','linkedin-newsletter','instagram','facebook','youtube',
       'email','whatsapp','whatsapp-canal','telefone','google-business','bing-places','search-console')
    and p_atribuicao ->> 'utm_medium' ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'
    and p_atribuicao ->> 'utm_content' ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'
  then
    v_atribuicao := jsonb_build_object(
      'classId', p_turma_id,
      'utm_campaign', p_atribuicao ->> 'utm_campaign',
      'utm_source', p_atribuicao ->> 'utm_source',
      'utm_medium', p_atribuicao ->> 'utm_medium',
      'utm_content', p_atribuicao ->> 'utm_content'
    );
    if p_atribuicao ->> 'capturedAt' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$' then
      begin
        v_captura := (p_atribuicao ->> 'capturedAt')::timestamptz;
        if v_captura between statement_timestamp() - interval '2160 hours' and statement_timestamp() then
          v_atribuicao := v_atribuicao || jsonb_build_object('capturedAt', p_atribuicao ->> 'capturedAt');
        end if;
      exception when datetime_field_overflow or invalid_datetime_format then
        null;
      end;
    end if;
  end if;

  v_confirmacao := public.registrar_inscricao_publica(
    p_nome_completo, p_email, p_cpf, p_telefone, p_cargo, p_orgao, p_tipo_aluno,
    p_turma_id, p_tipo_inscricao, p_forma_pagamento, p_observacoes
  );

  if v_atribuicao is not null then
    update public.inscricao
       set origem_campanha = v_atribuicao
     where turma_id = p_turma_id and codigo_confirmacao = v_confirmacao;
    if not found then
      raise exception 'A origem não corresponde à pré-inscrição criada.';
    end if;
  end if;
  return v_confirmacao;
end;
$$;

revoke execute on function public.registrar_inscricao_publica_com_origem(
  varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar,
  public.forma_pagamento, text, jsonb
) from public, anon, authenticated;
grant execute on function public.registrar_inscricao_publica_com_origem(
  varchar, varchar, varchar, varchar, varchar, varchar, public.tipo_aluno, varchar, varchar,
  public.forma_pagamento, text, jsonb
) to service_role;
commit;
