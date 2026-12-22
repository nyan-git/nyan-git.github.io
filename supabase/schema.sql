create table public.app_data (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  app text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, app)
);
alter table public.app_data enable row level security;
revoke all on public.app_data from anon;
grant select, insert, update on public.app_data to authenticated;
create policy "own rows" on public.app_data for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
