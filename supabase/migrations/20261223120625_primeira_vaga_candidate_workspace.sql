create table public.resumes (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 50000),
  updated_at timestamptz not null default now()
);
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  company text not null check (char_length(company) between 1 and 160),
  role text not null check (char_length(role) between 1 and 160),
  status text not null default 'Enviada' check (status in ('Salva','Enviada','Entrevista','Proposta','Encerrada')),
  applied_on date not null default current_date,
  url text not null default '' check (char_length(url) <= 2000),
  notes text not null default '' check (char_length(notes) <= 4000),
  created_at timestamptz not null default now()
);
create index applications_user_id_idx on public.applications(user_id);
alter table public.resumes enable row level security;
alter table public.applications enable row level security;
revoke all on public.resumes, public.applications from anon;
grant select,insert,update,delete on public.resumes, public.applications to authenticated;
create policy resumes_select_own on public.resumes for select to authenticated using ((select auth.uid()) = user_id);
create policy resumes_insert_own on public.resumes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy resumes_update_own on public.resumes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy resumes_delete_own on public.resumes for delete to authenticated using ((select auth.uid()) = user_id);
create policy applications_select_own on public.applications for select to authenticated using ((select auth.uid()) = user_id);
create policy applications_insert_own on public.applications for insert to authenticated with check ((select auth.uid()) = user_id);
create policy applications_update_own on public.applications for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy applications_delete_own on public.applications for delete to authenticated using ((select auth.uid()) = user_id);
