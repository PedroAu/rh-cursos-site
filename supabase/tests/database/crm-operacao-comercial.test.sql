-- CRM-01. Transactional fixtures; never touch a remote database.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public,extensions;
select no_plan();

insert into auth.users(id,email,raw_app_meta_data,raw_user_meta_data) values
('10000000-0000-4000-8000-000000000001','crm-admin@example.test','{"role":"admin"}','{"name":"Admin CRM"}'),
('10000000-0000-4000-8000-000000000002','crm-student@example.test','{"role":"student"}','{}'),
('10000000-0000-4000-8000-000000000003','crm-instructor@example.test','{"role":"instructor"}','{}');
update public.profiles set role = 'admin' where id = '10000000-0000-4000-8000-000000000001';
update public.profiles set role = 'instructor' where id = '10000000-0000-4000-8000-000000000003';
insert into public.lead(id,nome,email,tipo,status_crm,origem,deleted_at) values
('crm-contact','Contato CRM','contact@example.test','Curso','Novo','Teste CRM',null),
('crm-archived','Contato Arquivado',null,'Curso','Novo','Teste CRM',now());

select ok((select bool_and(relrowsecurity) from pg_class where oid in ('public.crm_deals'::regclass,'public.crm_activities'::regclass,'public.crm_deal_events'::regclass)), 'RLS covers all CRM tables');
select is((select data_type from information_schema.columns where table_schema='public' and table_name='crm_deals' and column_name='lead_id'),'character varying','contact FK matches actual varchar lead PK');
select ok(not has_table_privilege('anon','public.crm_deals','SELECT'), 'anon cannot read deals');
select ok(not has_table_privilege('authenticated','public.crm_deals','INSERT'), 'authenticated cannot insert deals directly');
select ok(not has_table_privilege('authenticated','public.crm_deals','UPDATE'), 'authenticated cannot update deals directly');
select ok(not has_table_privilege('authenticated','public.crm_deals','DELETE'), 'authenticated cannot delete deals');
select ok(not has_table_privilege('service_role','public.crm_deals','INSERT'), 'service role has no direct CRM mutations');
select ok(not has_table_privilege('authenticated','public.crm_activities','UPDATE'), 'activities update only through RPC');
select ok(not has_table_privilege('authenticated','public.crm_deal_events','INSERT'), 'caller cannot spoof audit actor');
select ok(not has_function_privilege('anon','public.crm_create_deal(uuid,jsonb)','EXECUTE'), 'anon cannot execute CRM create');
select ok(not has_function_privilege('service_role','public.crm_create_deal(uuid,jsonb)','EXECUTE'), 'service role cannot invoke caller mutation');
select ok(has_function_privilege('authenticated','public.crm_create_deal(uuid,jsonb)','EXECUTE'), 'authenticated RPC remains subject to runtime admin guard');

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select lives_ok($$select public.crm_create_deal('30000000-0000-4000-8000-000000000001','{"lead_id":"crm-contact","title":"Turma eSocial","pipeline":"course","amount_cents":125050,"probability":35}')$$,'admin creates deal');
select is((select amount_cents from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),125050::bigint,'integer cents preserved');
select is((select count(*)::integer from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001'),1,'create and event persisted');
select is((select actor_id from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001' limit 1),'10000000-0000-4000-8000-000000000001'::uuid,'actor comes from validated JWT');
select is((select name from public.crm_list_owners() where id='10000000-0000-4000-8000-000000000001'),'Admin CRM','admin owners RPC returns Auth name');
select is((select count(*)::integer from public.crm_list_owners() where id in ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000003')),1,'owners RPC excludes student and instructor');
select lives_ok($$select public.crm_create_deal('30000000-0000-4000-8000-000000000001','{"lead_id":"crm-contact","title":"Turma eSocial","pipeline":"course","amount_cents":125050,"probability":35}')$$,'equivalent retry is idempotent');
select is((select count(*)::integer from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001'),1,'retry does not duplicate event');
select throws_ok($$select public.crm_create_deal('30000000-0000-4000-8000-000000000001','{"lead_id":"crm-contact","title":"Outro","pipeline":"course","amount_cents":125050,"probability":35}')$$,'23505','CRM identifier reused with different payload','different retry payload is conflict');
select throws_ok($$select public.crm_create_deal('30000000-0000-4000-8000-000000000002','{"lead_id":"missing","title":"Deal","pipeline":"course","amount_cents":100,"probability":20}')$$,'23503','CRM contact is missing or archived','missing contact rejected');
select throws_ok($$select public.crm_create_deal('30000000-0000-4000-8000-000000000002','{"lead_id":"crm-archived","title":"Deal","pipeline":"course","amount_cents":100,"probability":20}')$$,'23503','CRM contact is missing or archived','archived contact rejected');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"owner_id":"10000000-0000-4000-8000-000000000002"}')$$,'23503','CRM owner must be an admin','nonadmin owner rejected');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"actor_id":"10000000-0000-4000-8000-000000000002"}')$$,'22023','Unknown CRM field','direct RPC cannot spoof actor');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"amount_cents":1.5}')$$,'22023','CRM numeric fields must be nonnegative integers','fractional cents rejected through direct RPC');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"probability":101}')$$,'22023','Invalid CRM probability','invalid probability rejected through direct RPC');
select lives_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"stage":"won","probability":25}')$$,'stage transition succeeds');
select is((select probability::integer from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),100,'won probability forced to 100');
select is((select version from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),2,'version increments');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',1,'{"title":"stale"}')$$,'PT409','CRM deal version conflict','stale version cannot overwrite newer change without triggering a hosted transaction retry');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',2,'{"stage":"lost"}')$$,'23514',null,'lost requires reason in database');
select is((select version from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),2,'failed outcome preserves version');
select is((select count(*)::integer from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001'),2,'failed mutations do not create audit events');
select lives_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',2,'{"stage":"lost","lost_reason":"Sem orçamento"}')$$,'loss with reason persists');
select is((select probability::integer from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),0,'lost probability forced to zero');
select lives_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',3,'{"stage":"qualification","probability":25}')$$,'reopen deal');
select is((select lost_reason from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),null::varchar,'reopened deal clears lost reason');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',4,'{"lost_reason":"incoerente"}')$$,'22023','CRM lost reason is only valid for lost deals','lost reason cannot remain on open deal');
select lives_ok($$select public.crm_create_activity('40000000-0000-4000-8000-000000000001','{"deal_id":"30000000-0000-4000-8000-000000000001","kind":"task","title":"Retomar contato","due_at":"2026-10-12T10:00:00-03:00"}')$$,'activity created');
select lives_ok($$select public.crm_create_activity('40000000-0000-4000-8000-000000000001','{"deal_id":"30000000-0000-4000-8000-000000000001","kind":"task","title":"Retomar contato","due_at":"2026-10-12T10:00:00-03:00"}')$$,'activity creation retry idempotent');
select is((select count(*)::integer from public.crm_activities where id='40000000-0000-4000-8000-000000000001'),1,'one activity after retry');
select lives_ok($$select public.crm_complete_activity('40000000-0000-4000-8000-000000000001',true)$$,'activity completed');
select ok((select completed_at is not null from public.crm_activities where id='40000000-0000-4000-8000-000000000001' limit 1),'completion timestamp persists');
select lives_ok($$select public.crm_complete_activity('40000000-0000-4000-8000-000000000001',true)$$,'completion retry idempotent');
select is((select count(*)::integer from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001' and event_type='activity_completed'),1,'completion retry does not duplicate event');
select lives_ok($$select public.crm_complete_activity('40000000-0000-4000-8000-000000000001',false)$$,'activity can be reopened');
select is((select completed_at from public.crm_activities where id='40000000-0000-4000-8000-000000000001' limit 1),null::timestamptz,'reopen clears completion');
select throws_ok($$update public.crm_deals set title='direct'$$,'42501','permission denied for table crm_deals','admin still cannot update directly');

select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select is((select count(*)::integer from public.crm_deals),0,'student cannot read deals through RLS');
select is((select count(*)::integer from public.crm_activities where id='40000000-0000-4000-8000-000000000001'),0,'student cannot read activities through RLS');
select is((select count(*)::integer from public.crm_deal_events where deal_id='30000000-0000-4000-8000-000000000001'),0,'student cannot read events through RLS');
select throws_ok($$select public.crm_list_owners()$$,'42501','CRM admin required','student cannot read admin directory');
select throws_ok($$select public.crm_complete_activity('40000000-0000-4000-8000-000000000001',true)$$,'42501','CRM admin required','student cannot execute privileged RPC');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*)::integer from public.crm_deals),0,'instructor cannot read deals through RLS');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',4,'{"title":"hack"}')$$,'42501','CRM admin required','instructor cannot write');
reset role;

select throws_ok($$update public.crm_deal_events set changes='{}'$$,'55000','CRM events are append-only','even privileged correction cannot overwrite audit');
select throws_ok($$delete from public.crm_deal_events$$,'55000','CRM events are append-only','audit delete blocked');
-- Inject an audit failure to prove rollback, not merely success-path event counts.
create function pg_temp.reject_crm_audit() returns trigger language plpgsql as $$begin raise exception using errcode='45000',message='CRM audit unavailable'; end$$;
create trigger crm_test_audit_failure before insert on public.crm_deal_events for each row execute function pg_temp.reject_crm_audit();
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',4,'{"title":"must rollback"}')$$,'45000','CRM audit unavailable','audit failure aborts deal mutation');
select is((select version from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),4,'version rolled back with audit failure');
select is((select title from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),'Turma eSocial'::varchar,'title rolled back with audit failure');
select throws_ok($$select public.crm_complete_activity('40000000-0000-4000-8000-000000000001',true)$$,'45000','CRM audit unavailable','audit failure aborts activity mutation');
select is((select completed_at from public.crm_activities where id='40000000-0000-4000-8000-000000000001' limit 1),null::timestamptz,'activity completion rolled back');
reset role;
drop trigger crm_test_audit_failure on public.crm_deal_events;
update public.profiles set role='student' where id='10000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select is((select count(*)::integer from public.crm_deals),0,'profile demotion removes read access immediately');
select throws_ok($$select public.crm_list_owners()$$,'42501','CRM admin required','profile demotion blocks RPC immediately');
reset role;
-- Assurance is enforced in RLS and direct PostgREST RPCs, independently of SSR.
update public.profiles set role='admin' where id='10000000-0000-4000-8000-000000000001';
insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at) values
('50000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','totp','verified',now(),now());
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select ok(not public.crm_has_admin_access(),'verified MFA with AAL1 denied by CRM helper');
select is((select count(*)::integer from public.crm_deals),0,'AAL1 cannot read CRM when verified MFA exists');
select throws_ok($$select public.crm_list_owners()$$,'42501','CRM admin required','AAL1 cannot bypass MFA through owners RPC');
select throws_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',4,'{"title":"MFA bypass"}')$$,'42501','CRM admin required','AAL1 direct mutation blocked when MFA is verified');
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
select ok(public.crm_has_admin_access(),'verified MFA with AAL2 accepted');
select is((select count(*)::integer from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),1,'AAL2 can read CRM');
select lives_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',4,'{"title":"MFA validated"}')$$,'AAL2 direct admin mutation succeeds');
select set_config('request.jwt.claims','{"aal":"unknown"}',true);
select ok(not public.crm_has_admin_access(),'unknown AAL fails closed');
select set_config('request.jwt.claims','{}',true);
select ok(not public.crm_has_admin_access(),'missing AAL fails closed');
reset role;
update auth.mfa_factors set status='unverified' where id='50000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select ok(public.crm_has_admin_access(),'unverified factor does not require AAL2');
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
select ok(public.crm_has_admin_access(),'valid AAL2 remains accepted without verified factors, matching canonical guard');
select is((select count(*)::integer from public.crm_deals where id='30000000-0000-4000-8000-000000000001'),1,'strong token can read after factor removal');
select lives_ok($$select public.crm_update_deal('30000000-0000-4000-8000-000000000001',5,'{"title":"Strong session remains valid"}')$$,'valid AAL2 mutation accepted after factor removal');
reset role;
update auth.users set raw_app_meta_data='{"role":"student"}' where id='10000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claims','{"aal":"aal1","app_metadata":{"role":"admin"}}',true);
select ok(not public.crm_has_admin_access(),'fresh Auth metadata demotion overrides stale admin token');
select is((select count(*)::integer from public.crm_deals),0,'Auth metadata demotion removes CRM reads immediately');
select throws_ok($$select public.crm_list_owners()$$,'42501','CRM admin required','Auth metadata demotion denies RPC despite admin profile/token');
reset role;
select * from finish();
rollback;

