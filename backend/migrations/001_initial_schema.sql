-- IAN Fintech Admin Control Panel — Initial PostgreSQL Schema (Supabase)
-- Jalankan migrasi ini di Supabase SQL Editor.

create table if not exists admin_roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  created_at timestamptz default now()
);

create table if not exists admin_permissions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text
);

create table if not exists admin_role_permissions (
  role_id uuid references admin_roles(id) on delete cascade,
  permission_id uuid references admin_permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role_id uuid references admin_roles(id),
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references admin_users(id) on delete set null,
  action_type text not null,
  target_resource text not null,
  previous_value jsonb,
  new_value jsonb,
  status text not null default 'SUCCESS',
  ip_address text,
  created_at timestamptz default now()
);

create table if not exists website_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references admin_users(id),
  updated_at timestamptz default now()
);

create table if not exists website_navigation (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  url text not null,
  sort_order int default 0,
  is_active boolean default true,
  target_device text default 'both',
  created_at timestamptz default now()
);

create table if not exists website_pages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists website_backups (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null,
  created_by uuid references admin_users(id),
  created_at timestamptz default now()
);

-- Seed default roles
insert into admin_roles (name, description) values
  ('Super Admin', 'Akses penuh seluruh sistem'),
  ('Admin Editor', 'Kelola konten dan tampilan website'),
  ('Admin Viewer', 'Akses baca dashboard dan laporan'),
  ('Admin Support', 'Kelola notifikasi dan masukan pengguna')
on conflict (name) do nothing;
