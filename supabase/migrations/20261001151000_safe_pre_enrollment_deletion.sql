-- An enrollment is only physically deleted while it is an unprocessed
-- pre-enrollment. Financial and certificate records are retained for audit and
-- reconciliation; those records must be cancelled through their own workflow.
begin;

create or replace function public.excluir_pre_inscricao(
  p_inscricao_id varchar
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_status public.status_inscricao;
  v_certificado_emitido boolean;
begin
  select status_inscricao, certificado_emitido
    into v_status, v_certificado_emitido
    from public.inscricao
   where id = p_inscricao_id
   for update;

  if not found then
    raise exception 'Pré-inscrição não encontrada.' using errcode = 'RH404';
  end if;

  if v_status <> 'Pendente' then
    raise exception 'Somente pré-inscrições pendentes podem ser excluídas. Cancele os demais registros para preservar o histórico.'
      using errcode = 'RH409';
  end if;

  if v_certificado_emitido
     or exists (select 1 from public.certificado where inscricao_id = p_inscricao_id)
     or exists (select 1 from public.pagamento where inscricao_id = p_inscricao_id) then
    raise exception 'Não é possível excluir uma pré-inscrição com pagamento ou certificado. Cancele o registro para preservar o histórico.'
      using errcode = 'RH409';
  end if;

  delete from public.inscricao where id = p_inscricao_id;
  return true;
end;
$$;

revoke all on function public.excluir_pre_inscricao(varchar)
  from public, anon, authenticated;
grant execute on function public.excluir_pre_inscricao(varchar) to service_role;

comment on function public.excluir_pre_inscricao(varchar) is
  'Exclui atomicamente apenas pré-inscrição pendente sem pagamento ou certificado; demais registros devem ser cancelados para preservar histórico.';

commit;
