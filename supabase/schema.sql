-- HanaDollars Stock Analyzer – bảng khách hàng
-- Chạy file này trong Supabase SQL Editor (Project → SQL Editor → New query).
-- Chỉ server (dùng SUPABASE_SERVICE_ROLE_KEY trong /api) mới đọc/ghi được bảng này:
-- Row Level Security được bật nhưng KHÔNG có policy nào, nên vai trò anon/authenticated
-- của Supabase (dùng bởi trình duyệt) bị chặn hoàn toàn; chỉ service_role (bỏ qua RLS) truy cập được.

create extension if not exists pgcrypto;

create table if not exists public.customers (
  id                uuid primary key default gen_random_uuid(),
  full_name         text not null,
  dob               date not null,
  email             text not null unique,
  phone             text not null,
  city              text not null,
  address           text not null,
  has_account       boolean not null default false,
  account_duration  text,
  broker            text,
  password_hash     text not null,
  code_hash         text not null,
  code_issued_at    timestamptz,
  code_sent_at      timestamptz,
  activated         boolean not null default false,
  last_active_at    timestamptz,
  consent_at        timestamptz not null,
  created_at        timestamptz not null default now(),
  constraint customers_email_lower check (email = lower(email))
);

create index if not exists customers_email_idx on public.customers (email);
create index if not exists customers_created_at_idx on public.customers (created_at desc);

alter table public.customers enable row level security;
-- Không tạo policy nào ở đây – xem ghi chú phía trên.
