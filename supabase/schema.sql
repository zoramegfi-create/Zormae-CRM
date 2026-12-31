create table if not exists public.customers(
 id uuid primary key default gen_random_uuid(),
 name text not null, phone text not null, place text, product text,
 category text check(category in ('Fabricator','B2B','B2C')),
 source text, staff text, follow_up date, notes text,
 created_by uuid references auth.users(id), created_at timestamptz default now());
alter table public.customers enable row level security;
create policy "staff read" on public.customers for select to authenticated using(true);
create policy "staff insert" on public.customers for insert to authenticated with check(created_by=auth.uid());
create policy "staff update" on public.customers for update to authenticated using(true) with check(true);
-- Passwords are hashed by Supabase Auth. Never store plain passwords.
-- App uses Supabase client parameterized queries; no raw SQL string building, preventing SQL injection.
