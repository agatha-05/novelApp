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
-- 4. Statistik publik, rating, dan komentar anonim.
--    Semua akses lewat RPC agar tabel mentah tidak bisa dibaca/ditulis
--    langsung dari browser.
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.novel_stats (
  novel_id text primary key,
  views bigint not null default 0 check (views >= 0),
  rating_sum integer not null default 0,
  rating_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.novel_stats enable row level security;
revoke all on public.novel_stats from anon, authenticated;

create table if not exists public.novel_ratings (
  novel_id text not null,
  device_id text not null,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (novel_id, device_id)
);

alter table public.novel_ratings enable row level security;
revoke all on public.novel_ratings from anon, authenticated;

create table if not exists public.novel_comments (
  id uuid primary key default gen_random_uuid(),
  novel_id text not null,
  author_name text not null default 'Pembaca',
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

alter table public.novel_comments enable row level security;
revoke all on public.novel_comments from anon, authenticated;

create index if not exists novel_comments_novel_status_idx
  on public.novel_comments (novel_id, status, created_at desc);

-- Tambah satu kunjungan global. Tidak mengubah updated_at site_state,
-- jadi tidak memicu auto-pull seluruh perpustakaan.
create or replace function public.increment_novel_view(p_novel_id text)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  next_views bigint;
begin
  if p_novel_id is null or length(trim(p_novel_id)) = 0 or length(p_novel_id) > 160 then
    raise exception 'Novel tidak valid';
  end if;

  insert into public.novel_stats (novel_id, views)
  values (trim(p_novel_id), 1)
  on conflict (novel_id) do update
    set views = public.novel_stats.views + 1,
        updated_at = now()
  returning views into next_views;

  return next_views;
end;
$$;

revoke all on function public.increment_novel_view(text) from public;
grant execute on function public.increment_novel_view(text) to anon, authenticated;

-- Rating 1–5 per perangkat. Satu perangkat hanya punya satu rating
-- per novel; rating bisa diubah.
create or replace function public.rate_novel(p_novel_id text, p_device_id text, p_rating integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  old_rating integer;
  next_sum integer;
  next_count integer;
  average numeric;
begin
  if p_novel_id is null or length(trim(p_novel_id)) = 0 or length(p_novel_id) > 160 then
    raise exception 'Novel tidak valid';
  end if;

  if p_device_id is null or length(trim(p_device_id)) < 8 or length(p_device_id) > 120 then
    raise exception 'Perangkat tidak valid';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Rating harus 1 sampai 5';
  end if;

  select rating into old_rating
  from public.novel_ratings
  where novel_id = trim(p_novel_id) and device_id = trim(p_device_id)
  for update;

  if old_rating is null then
    insert into public.novel_ratings (novel_id, device_id, rating)
    values (trim(p_novel_id), trim(p_device_id), p_rating);

    insert into public.novel_stats (novel_id, rating_sum, rating_count)
    values (trim(p_novel_id), p_rating, 1)
    on conflict (novel_id) do update
      set rating_sum = public.novel_stats.rating_sum + excluded.rating_sum,
          rating_count = public.novel_stats.rating_count + 1,
          updated_at = now()
    returning rating_sum, rating_count into next_sum, next_count;
  else
    update public.novel_ratings
    set rating = p_rating, updated_at = now()
    where novel_id = trim(p_novel_id) and device_id = trim(p_device_id);

    update public.novel_stats
    set rating_sum = greatest(0, rating_sum - old_rating + p_rating),
        updated_at = now()
    where novel_id = trim(p_novel_id)
    returning rating_sum, rating_count into next_sum, next_count;

    if next_sum is null then
      insert into public.novel_stats (novel_id, rating_sum, rating_count)
      values (trim(p_novel_id), p_rating, 1)
      returning rating_sum, rating_count into next_sum, next_count;
    end if;
  end if;

  average := case when coalesce(next_count, 0) > 0 then round(next_sum::numeric / next_count, 2) else 0 end;

  return jsonb_build_object(
    'rating_avg', average,
    'rating_count', coalesce(next_count, 0),
    'user_rating', p_rating
  );
end;
$$;

revoke all on function public.rate_novel(text, text, integer) from public;
grant execute on function public.rate_novel(text, text, integer) to anon, authenticated;

-- Statistik + komentar yang sudah disetujui untuk halaman detail novel.
create or replace function public.get_novel_social(p_novel_id text, p_device_id text default null)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'stats', jsonb_build_object(
      'views', coalesce((select views from public.novel_stats where novel_id = trim(p_novel_id)), 0),
      'rating_avg', coalesce((
        select round(rating_sum::numeric / nullif(rating_count, 0), 2)
        from public.novel_stats
        where novel_id = trim(p_novel_id)
      ), 0),
      'rating_count', coalesce((select rating_count from public.novel_stats where novel_id = trim(p_novel_id)), 0),
      'comments_count', (
        select count(*)
        from public.novel_comments
        where novel_id = trim(p_novel_id) and status = 'approved'
      )
    ),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'author_name', c.author_name,
        'body', c.body,
        'created_at', c.created_at
      ) order by c.created_at desc)
      from (
        select id, author_name, body, created_at
        from public.novel_comments
        where novel_id = trim(p_novel_id) and status = 'approved'
        order by created_at desc
        limit 50
      ) c
    ), '[]'::jsonb),
    'user_rating', (
      select rating
      from public.novel_ratings
      where novel_id = trim(p_novel_id)
        and p_device_id is not null
        and device_id = trim(p_device_id)
      limit 1
    )
  );
$$;

revoke all on function public.get_novel_social(text, text) from public;
grant execute on function public.get_novel_social(text, text) to anon, authenticated;

-- Komentar anonim masuk sebagai pending; admin harus menyetujui.
create or replace function public.submit_comment(p_novel_id text, p_author_name text, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  clean_name text;
  clean_body text;
  new_id uuid;
begin
  if p_novel_id is null or length(trim(p_novel_id)) = 0 or length(p_novel_id) > 160 then
    raise exception 'Novel tidak valid';
  end if;

  clean_name := nullif(left(trim(coalesce(p_author_name, '')), 40), '');
  if clean_name is null then
    clean_name := 'Pembaca';
  end if;

  clean_body := trim(coalesce(p_body, ''));
  if length(clean_body) < 3 then
    raise exception 'Komentar minimal 3 karakter';
  end if;
  if length(clean_body) > 2000 then
    raise exception 'Komentar maksimal 2000 karakter';
  end if;

  insert into public.novel_comments (novel_id, author_name, body, status)
  values (trim(p_novel_id), clean_name, clean_body, 'pending')
  returning id into new_id;

  return jsonb_build_object('ok', true, 'id', new_id, 'status', 'pending');
end;
$$;

revoke all on function public.submit_comment(text, text, text) from public;
grant execute on function public.submit_comment(text, text, text) to anon, authenticated;

-- Daftar komentar untuk admin, termasuk yang masih pending.
create or replace function public.admin_list_comments(admin_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
begin
  select value into expected from public.site_secrets where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id,
      'novel_id', c.novel_id,
      'author_name', c.author_name,
      'body', c.body,
      'status', c.status,
      'created_at', c.created_at
    ) order by (c.status = 'pending') desc, c.created_at desc)
    from public.novel_comments c
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.admin_list_comments(text) from public;
grant execute on function public.admin_list_comments(text) to anon, authenticated;

create or replace function public.admin_moderate_comment(admin_key text, comment_id uuid, new_status text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
  result jsonb;
begin
  select value into expected from public.site_secrets where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  if new_status not in ('pending', 'approved') then
    raise exception 'Status komentar tidak valid';
  end if;

  update public.novel_comments
  set status = new_status
  where id = comment_id
  returning jsonb_build_object('id', id, 'status', status) into result;

  if result is null then
    raise exception 'Komentar tidak ditemukan';
  end if;

  return result;
end;
$$;

revoke all on function public.admin_moderate_comment(text, uuid, text) from public;
grant execute on function public.admin_moderate_comment(text, uuid, text) to anon, authenticated;

create or replace function public.admin_delete_comment(admin_key text, comment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
  deleted integer;
begin
  select value into expected from public.site_secrets where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  delete from public.novel_comments where id = comment_id;
  get diagnostics deleted = row_count;

  if deleted = 0 then
    raise exception 'Komentar tidak ditemukan';
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.admin_delete_comment(text, uuid) from public;
grant execute on function public.admin_delete_comment(text, uuid) to anon, authenticated;

create or replace function public.admin_social_summary(admin_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
begin
  select value into expected from public.site_secrets where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  return jsonb_build_object(
    'views', coalesce((select sum(views) from public.novel_stats), 0),
    'ratings', coalesce((select sum(rating_count) from public.novel_stats), 0),
    'comments_pending', (select count(*) from public.novel_comments where status = 'pending'),
    'comments_approved', (select count(*) from public.novel_comments where status = 'approved')
  );
end;
$$;

revoke all on function public.admin_social_summary(text) from public;
grant execute on function public.admin_social_summary(text) to anon, authenticated;

create or replace function public.admin_delete_novel_social(admin_key text, p_novel_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
begin
  select value into expected from public.site_secrets where key = 'admin_key';

  if expected is null or admin_key is null or admin_key <> expected then
    raise exception 'Kode admin salah';
  end if;

  if p_novel_id is null or length(trim(p_novel_id)) = 0 then
    raise exception 'Novel tidak valid';
  end if;

  delete from public.novel_comments where novel_id = trim(p_novel_id);
  delete from public.novel_ratings where novel_id = trim(p_novel_id);
  delete from public.novel_stats where novel_id = trim(p_novel_id);

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.admin_delete_novel_social(text, text) from public;
grant execute on function public.admin_delete_novel_social(text, text) to anon, authenticated;

-- ============================================================
-- 5. GANTI kode admin di bawah dengan kode rahasia pilihanmu.
--    Gunakan kode yang panjang, misalnya 24+ karakter acak.
--    Kode yang sama dimasukkan di Dashboard → Pengaturan → Kode admin.
-- ============================================================

insert into public.site_secrets (key, value)
values ('admin_key', 'GANTI-KODE-ADMIN-INI-DENGAN-KODE-PANJANG')
on conflict (key) do update set value = excluded.value;
