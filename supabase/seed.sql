-- Fixtures exclusivas da stack Supabase local. Este arquivo não é uma
-- migration remota: `supabase db reset` o aplica depois das migrations para
-- manter jornadas temporais E2E determinísticas sem reabrir turmas em produção.
update public.turma
   set data_inicio = case id
         when 'class-public-licitacoes-1' then date '2099-08-20'
         when 'class-public-esocial-1' then date '2099-08-27'
         else data_inicio
       end,
       data_fim = case id
         when 'class-public-licitacoes-1' then date '2099-08-20'
         when 'class-public-esocial-1' then date '2099-08-27'
         else data_fim
       end,
       status = 'Aberta',
       deleted_at = null
 where id in ('class-public-licitacoes-1', 'class-public-esocial-1');
