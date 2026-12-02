-- ============================================================
-- NovelKu — Supabase schema
-- Jalankan seluruh file ini di Supabase SQL Editor.
-- ============================================================

-- 1. Satu baris berisi seluruh perpustakaan publik (novel, volume, chapter).
create table if not exists public.site_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_state enable row level security;

drop policy if exists "site_state_public_read" on public.site_state;
create policy "site_state_public_read"
  on public.site_state
  for select
  using (true);

grant select on public.site_state to anon, authenticated;

-- 2. Menyimpan kode admin. Tabel ini tidak bisa dibaca dari browser.
create table if not exists public.site_secrets (
  key text primary key,
  value text not null
);

alter table public.site_secrets enable row level security;
revoke all on public.site_secrets from anon, authenticated;

-- 3. Fungsi tulis. Hanya bisa dipakai jika kode admin cocok.
--    Pembaca tetap bisa membaca data tanpa login.
create or replace function public.save_site_state(admin_key text, payload jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
  saved_at timestamptz := now();
begin
  select value into expected
  from public.site_secrets
  where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'Payload tidak valid';
  end if;

  insert into public.site_state (id, data, updated_at)
  values ('main', payload, saved_at)
  on conflict (id) do update
    set data = excluded.data,
        updated_at = saved_at;

  return saved_at;
end;
$$;

revoke all on function public.save_site_state(text, jsonb) from public;
grant execute on function public.save_site_state(text, jsonb) to anon, authenticated;

-- ============================================================
-- 4. GANTI kode admin di bawah dengan kode rahasia pilihanmu.
--    Gunakan kode yang panjang, misalnya 24+ karakter acak.
--    Kode yang sama dimasukkan di Dashboard → Pengaturan → Kode admin.
-- ============================================================

insert into public.site_secrets (key, value)
values ('admin_key', 'GANTI-KODE-ADMIN-INI-DENGAN-KODE-PANJANG')
on conflict (key) do update set value = excluded.value;
