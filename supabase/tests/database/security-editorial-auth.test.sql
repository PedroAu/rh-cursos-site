begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,email,raw_app_meta_data,raw_user_meta_data) values
('99999999-0000-4000-8000-000000000001','security-admin@example.invalid','{"role":"admin"}','{}'),
('99999999-0000-4000-8000-000000000002','security-student@example.invalid','{"role":"student"}','{}');
update public.profiles set role='admin' where id='99999999-0000-4000-8000-000000000001';
insert into public.post_blog(id,titulo,slug,resumo,conteudo,categoria,autor,status)
values ('security-regression-draft','Original','security-regression-draft','Resumo','Conteúdo','Teste','Teste','Rascunho');
select ok(not has_function_privilege('anon','public.admin_save_blog_post_content(varchar,uuid,jsonb)','EXECUTE'),'anonymous cannot edit via privileged RPC');
select ok(not has_function_privilege('authenticated','public.admin_transition_blog_post(varchar,varchar,uuid,timestamptz)','EXECUTE'),'authenticated cannot spoof editorial actor');
select ok(not has_function_privilege('anon','public.can_blog_capability(uuid,text)','EXECUTE'),'anonymous cannot probe actor capabilities');
set local role anon;
select throws_ok($$select public.admin_save_blog_post_content('security-regression-draft','99999999-0000-4000-8000-000000000001','{"titulo":"Spoofed"}')$$,'42501','permission denied for function admin_save_blog_post_content','anonymous edit rejected before actor lookup');
select throws_ok($$select public.admin_transition_blog_post('security-regression-draft','publish','99999999-0000-4000-8000-000000000001')$$,'42501','permission denied for function admin_transition_blog_post','anonymous publication rejected');
reset role;
set local role service_role;
select is((public.admin_save_blog_post_content('security-regression-draft','99999999-0000-4000-8000-000000000001','{"titulo":"Legitimate","destaque":true,"ordem_curadoria":2}')).titulo::text,'Legitimate','trusted editorial consumer still edits');
select is((select destaque from public.post_blog where id='security-regression-draft'),true,'trusted editorial save persists highlight');
select is((select ordem_curadoria from public.post_blog where id='security-regression-draft'),2,'trusted editorial save persists curation order');
select is((public.admin_transition_blog_post('security-regression-draft','publish','99999999-0000-4000-8000-000000000001')).status::text,'Publicado','trusted editorial consumer still publishes');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','99999999-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal1","app_metadata":{"role":"admin"}}',true);
select ok(public.is_admin(),'admin without verified MFA can use AAL1');
reset role;
insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at) values
('99999999-0000-4000-8000-000000000003','99999999-0000-4000-8000-000000000001','totp','verified',now(),now());
set local role authenticated;
select ok(not public.is_admin(),'verified MFA with AAL1 denied even on direct Data API');
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
select ok(public.is_admin(),'verified MFA with AAL2 accepted');
select set_config('request.jwt.claims','{}',true);
select ok(not public.is_admin(),'missing assurance denied');
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
reset role;
update auth.users set raw_app_meta_data='{"role":"student"}' where id='99999999-0000-4000-8000-000000000001';
set local role authenticated;
select ok(not public.is_admin(),'fresh demotion denies old admin JWT/profile');
select set_config('request.jwt.claim.sub','99999999-0000-4000-8000-000000000002',true);
select ok(not public.is_admin(),'student cannot become admin by knowing an admin UUID');
reset role;
select * from finish();
rollback;
