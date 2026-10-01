begin;

select plan(6);

insert into public.curso (id, titulo, slug, status)
values ('safe-delete-course', 'Curso para exclusão', 'safe-delete-course', 'Ativo');
insert into public.turma (id, curso_id, data_inicio, data_fim, modalidade, status, vagas_total, vagas_preenchidas)
values ('safe-delete-class', 'safe-delete-course', '2026-12-01', '2026-12-01', 'Online', 'Aberta', 10, 0);
insert into public.aluno (id, nome_completo, email, tipo_aluno)
values
  ('safe-delete-student-pending', 'Pendente sem vínculo', 'pending-safe-delete@example.test', 'PF'),
  ('safe-delete-student-confirmed', 'Confirmada', 'confirmed-safe-delete@example.test', 'PF'),
  ('safe-delete-student-certificate', 'Com certificado', 'certificate-safe-delete@example.test', 'PF');
insert into public.inscricao (id, aluno_id, turma_id, status_inscricao)
values
  ('safe-delete-pending', 'safe-delete-student-pending', 'safe-delete-class', 'Pendente'),
  ('safe-delete-confirmed', 'safe-delete-student-confirmed', 'safe-delete-class', 'Confirmada'),
  ('safe-delete-certificate', 'safe-delete-student-certificate', 'safe-delete-class', 'Pendente');
insert into public.certificado (inscricao_id, numero_certificado)
values ('safe-delete-certificate', 'SAFE-DELETE-CERTIFICATE');

select ok(public.excluir_pre_inscricao('safe-delete-pending'), 'exclui pré-inscrição pendente sem vínculos');
select ok(not exists(select 1 from public.inscricao where id = 'safe-delete-pending'), 'pré-inscrição simples foi removida');
select throws_ok($$select public.excluir_pre_inscricao('safe-delete-confirmed')$$, 'RH409',
  'Somente pré-inscrições pendentes podem ser excluídas. Cancele os demais registros para preservar o histórico.',
  'não remove matrícula confirmada');
select throws_ok($$select public.excluir_pre_inscricao('safe-delete-certificate')$$, 'RH409',
  'Não é possível excluir uma pré-inscrição com pagamento ou certificado. Cancele o registro para preservar o histórico.',
  'não remove pré-inscrição com certificado');
select throws_ok($$select public.excluir_pre_inscricao('safe-delete-missing')$$, 'RH404', 'Pré-inscrição não encontrada.',
  'retorna erro claro para referência inexistente');
select ok(has_function_privilege('service_role', 'public.excluir_pre_inscricao(varchar)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.excluir_pre_inscricao(varchar)', 'EXECUTE'),
  'somente o canal server-side pode excluir pré-inscrição');

select * from finish();
rollback;
