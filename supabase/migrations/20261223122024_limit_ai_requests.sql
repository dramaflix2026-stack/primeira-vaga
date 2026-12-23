create table public.ai_request_usage (
  usage_date date not null,
  scope text not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (usage_date, scope)
);
alter table public.ai_request_usage enable row level security;
revoke all on public.ai_request_usage from public, anon, authenticated;
grant select,insert,update on public.ai_request_usage to service_role;
create function public.reserve_ai_request(p_user_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  d date := (now() at time zone 'UTC')::date;
  u text := 'user:' || p_user_id::text;
  n_user integer;
  n_global integer;
begin
  if p_user_id is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('primeira_vaga_ai_' || d::text, 0));
  select coalesce((select request_count from public.ai_request_usage where usage_date=d and scope=u),0) into n_user;
  select coalesce((select request_count from public.ai_request_usage where usage_date=d and scope='global'),0) into n_global;
  if n_user >= 5 or n_global >= 50 then return false; end if;
  insert into public.ai_request_usage(usage_date,scope,request_count) values(d,u,1),(d,'global',1)
  on conflict(usage_date,scope) do update set request_count=ai_request_usage.request_count+1;
  return true;
end;
$$;
revoke all on function public.reserve_ai_request(uuid) from public, anon, authenticated;
grant execute on function public.reserve_ai_request(uuid) to service_role;
