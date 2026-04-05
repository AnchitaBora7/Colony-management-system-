-- ============================================================
-- Colony Membership Management System - Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- 1. MEMBERS TABLE
create table if not exists public.members (
  id          uuid references auth.users(id) on delete cascade primary key,
  full_name   text not null,
  email       text not null unique,
  phone       text,
  flat_number text not null,
  ownership_type text check (ownership_type in ('owner', 'tenant')) default 'tenant',
  role        text check (role in ('admin', 'member')) default 'member',
  latitude    decimal(9,6),
  longitude   decimal(9,6),
  join_date   date default current_date,
  created_at  timestamptz default now()
);

-- 2. ROW LEVEL SECURITY
alter table public.members enable row level security;

-- All authenticated users can read all members
create policy "Authenticated users can read members"
  on public.members for select
  using (auth.role() = 'authenticated');

-- Users can insert their own row (id must match their auth uid)
create policy "Users can insert their own record"
  on public.members for insert
  with check (auth.uid() = id);

-- Users can update their own row; admins can update any row
create policy "Users can update own record, admins can update all"
  on public.members for update
  using (
    auth.uid() = id
    or exists (
      select 1 from public.members
      where id = auth.uid() and role = 'admin'
    )
  );

-- Only admins can delete
create policy "Admins can delete members"
  on public.members for delete
  using (
    exists (
      select 1 from public.members
      where id = auth.uid() and role = 'admin'
    )
  );

-- 3. ADMIN LOG TABLE
create table if not exists public.admin_log (
  log_id      serial primary key,
  admin_id    uuid references public.members(id),
  action      text not null,
  target_id   uuid,
  created_at  timestamptz default now()
);

alter table public.admin_log enable row level security;

create policy "Admins can insert logs"
  on public.admin_log for insert
  with check (
    exists (
      select 1 from public.members
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can read logs"
  on public.admin_log for select
  using (
    exists (
      select 1 from public.members
      where id = auth.uid() and role = 'admin'
    )
  );

-- 4. HELPER FUNCTION: make a user an admin by email
-- Usage: select make_admin('user@email.com');
create or replace function make_admin(user_email text)
returns void language plpgsql security definer as $$
begin
  update public.members set role = 'admin' where email = user_email;
end;
$$;

-- 5. SEED DATA (optional demo members - requires real auth users)
-- You will create the admin account via the Register page,
-- then promote it with: select make_admin('your@email.com');
