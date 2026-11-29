-- =====================================================================
-- Prancheta — erros dos aparelhos (para o painel admin)
--
-- O app manda erros de tela (tela em branco, falha ao carregar arquivo do
-- site) para cá. Leve: guarda só os 300 mais recentes, no máximo 10 por
-- usuário por hora, textos cortados. Lido só pelo admin.
-- =====================================================================

create table if not exists public.client_errors (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete cascade,
  path    text,
  message text not null,
  stack   text,
  ua      text
);
create index if not exists client_errors_user on public.client_errors (user_id, at desc);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;

create or replace function public.report_error(p_path text, p_message text, p_stack text, p_ua text) returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or coalesce(trim(p_message), '') = '' then return; end if;
  if (select count(*) from public.client_errors where user_id = uid and at > now() - interval '1 hour') >= 10 then return; end if;
  insert into public.client_errors (user_id, path, message, stack, ua)
  values (uid, left(p_path, 120), left(p_message, 300), left(p_stack, 1200), left(p_ua, 200));
  delete from public.client_errors where id <= (select max(id) - 300 from public.client_errors);
end $$;
revoke all on function public.report_error(text, text, text, text) from public, anon;
grant execute on function public.report_error(text, text, text, text) to authenticated;

create or replace function public.admin_errors(p_limit int default 100) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_admin();
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', e.id, 'at', e.at, 'path', e.path, 'message', e.message, 'stack', e.stack, 'ua', e.ua,
                                        'user_id', e.user_id, 'email', u.email, 'name', c.name) order by e.id desc)
      from (select * from public.client_errors order by id desc limit least(p_limit, 300)) e
      left join auth.users u on u.id = e.user_id
      left join public.clubs c on c.id = e.user_id), '[]'::jsonb);
end $$;
revoke all on function public.admin_errors(int) from public, anon;
grant execute on function public.admin_errors(int) to authenticated;

-- limpar a lista pelo painel (depois de corrigir)
create or replace function public.admin_clear_errors() returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_admin();
  delete from public.client_errors;
  insert into public.admin_log (admin, action, detail) values (auth.uid(), 'limpar erros', null);
end $$;
revoke all on function public.admin_clear_errors() from public, anon;
grant execute on function public.admin_clear_errors() to authenticated;
