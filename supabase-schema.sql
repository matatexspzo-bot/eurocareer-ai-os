-- ============================================================
-- Eurocareer AI OS — Supabase Schema (Free Tier)
-- Run this in: Supabase Project > SQL Editor > New query > Run
-- Tables are prefixed visa_os_ so they don't clash with any
-- existing project (e.g. Taj-Indian-Group-Sales-CRM).
-- ============================================================

create table if not exists public.visa_os_clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  email text,
  country text,
  visa_type text,
  stage text default 'Lead',
  agreed_fee numeric default 0,
  paid numeric default 0,
  documents_note text,
  created_at timestamptz default now()
);

create table if not exists public.visa_os_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  assignee text,
  priority text default 'Medium',
  due_label text,
  status text default 'todo',
  note text,
  created_at timestamptz default now()
);

create table if not exists public.visa_os_suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text,
  contact_person text,
  phone text,
  commission_terms text,
  note text,
  created_at timestamptz default now()
);

create table if not exists public.visa_os_transactions (
  id uuid primary key default gen_random_uuid(),
  type text check (type in ('Income','Expense')),
  title text,
  amount numeric default 0,
  category text,
  created_at timestamptz default now()
);

create table if not exists public.visa_os_posts (
  id uuid primary key default gen_random_uuid(),
  platform text,
  title text,
  body text,
  status text default 'Approved',
  created_at timestamptz default now()
);

create table if not exists public.visa_os_messages (
  id uuid primary key default gen_random_uuid(),
  client_name text,
  phone text,
  direction text,
  body text,
  created_at timestamptz default now()
);

-- Row Level Security: open policies for this single-business app.
-- Tighten these (auth) before exposing to multiple businesses/staff accounts.
alter table public.visa_os_clients enable row level security;
alter table public.visa_os_tasks enable row level security;
alter table public.visa_os_suppliers enable row level security;
alter table public.visa_os_transactions enable row level security;
alter table public.visa_os_posts enable row level security;
alter table public.visa_os_messages enable row level security;

do $$
declare t text;
begin
  foreach t in array array['visa_os_clients','visa_os_tasks','visa_os_suppliers','visa_os_transactions','visa_os_posts','visa_os_messages']
  loop
    execute format('drop policy if exists "open_all" on public.%I', t);
    execute format('create policy "open_all" on public.%I for all using (true) with check (true)', t);
  end loop;
end $$;

-- Optional demo rows (safe to delete after)
-- insert into public.visa_os_clients (full_name, phone, country, visa_type, stage, agreed_fee, paid)
-- values ('Demo Client','919876543210','Canada','Student Visa','Counseling',85000,40000);

-- ===== AI Company OS v5 additions (applications, vacancies, installments, approvals, audit) =====
create table if not exists public.visa_os_applications (
  id uuid primary key default gen_random_uuid(),
  candidate_name text, country text, visa_type text, stage text default 'New Enquiry',
  created_at timestamptz default now()
);
create table if not exists public.visa_os_vacancies (
  id uuid primary key default gen_random_uuid(),
  employer text, country text, role text, openings int default 1, salary text, status text default 'Open',
  created_at timestamptz default now()
);
create table if not exists public.visa_os_installments (
  id uuid primary key default gen_random_uuid(),
  candidate_name text, amount numeric default 0, label text, remarks text, receipt_name text,
  created_at timestamptz default now()
);
create table if not exists public.visa_os_approvals (
  id uuid primary key default gen_random_uuid(),
  title text, requested_by text, detail text, status text default 'pending',
  created_at timestamptz default now()
);
create table if not exists public.visa_os_audit (
  id uuid primary key default gen_random_uuid(),
  action text, detail text, created_at timestamptz default now()
);
alter table public.visa_os_applications enable row level security;
alter table public.visa_os_vacancies enable row level security;
alter table public.visa_os_installments enable row level security;
alter table public.visa_os_approvals enable row level security;
alter table public.visa_os_audit enable row level security;
do $$
declare t text;
begin
  foreach t in array array['visa_os_applications','visa_os_vacancies','visa_os_installments','visa_os_approvals','visa_os_audit']
  loop
    execute format('drop policy if exists "open_all" on public.%I', t);
    execute format('create policy "open_all" on public.%I for all using (true) with check (true)', t);
  end loop;
end $$;

-- ===== Snapshot sync table (used by Settings > Sync to Cloud / Restore) =====
-- LIVE in project EUROCAREER HUB OS (pqhtqggnokmgejkvlhmb) since 2026-12-26.
create table if not exists public.visa_os_snapshots (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.visa_os_snapshots enable row level security;
drop policy if exists "open_all" on public.visa_os_snapshots;
create policy "open_all" on public.visa_os_snapshots for all using (true) with check (true);
