-- Mantem o perfil criado pelo trigger alinhado ao contrato RBAC atual.
-- Desde 20260604164120, profiles.role aceita somente student, instructor e admin.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (
    new.id,
    case new.raw_app_meta_data ->> 'role'
      when 'admin' then 'admin'
      when 'instructor' then 'instructor'
      else 'student'
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'Cria profiles com role RBAC valida; usa student quando a claim nao informa admin ou instructor.';
