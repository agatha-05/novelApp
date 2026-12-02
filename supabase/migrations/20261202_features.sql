-- ============================================================
-- NovelKu — migrasi fitur v22
-- Jalankan file ini di Supabase SQL Editor setelah schema.sql.
-- File ini tidak berisi kode admin.
--
-- Isi migrasi:
--   1. Penyimpanan site_state terpecah (chunk) agar aman untuk
--      perpustakaan besar dan tidak melewati batas satu baris.
--   2. Anti-spam komentar berbasis perangkat di sisi server.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Chunked site_state
-- ------------------------------------------------------------

create table if not exists public.site_state_chunks (
  id text not null default 'main',
  part integer not null,
  data text not null,
  updated_at timestamptz not null default now(),
  primary key (id, part)
);

alter table public.site_state_chunks enable row level security;

drop policy if exists "site_state_chunks_public_read" on public.site_state_chunks;
create policy "site_state_chunks_public_read"
  on public.site_state_chunks
  for select
  using (true);

revoke all on public.site_state_chunks from anon, authenticated;
grant select on public.site_state_chunks to anon, authenticated;

create or replace function public.save_site_state(admin_key text, payload jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  expected text;
  saved_at timestamptz := now();
  payload_text text;
  chunk_size integer := 250000;
  total_parts integer;
  part_no integer;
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

  payload_text := payload::text;
  total_parts := greatest(1, ceil(length(payload_text)::numeric / chunk_size)::integer);

  delete from public.site_state_chunks where id = 'main';

  for part_no in 0..total_parts - 1 loop
    insert into public.site_state_chunks (id, part, data, updated_at)
    values (
      'main',
      part_no,
      substring(payload_text from (part_no * chunk_size + 1) for chunk_size),
      saved_at
    );
  end loop;

  insert into public.site_state (id, data, updated_at)
  values (
    'main',
    jsonb_build_object(
      'app', coalesce(payload->>'app', 'NovelKu'),
      'version', coalesce(payload->>'version', '2'),
      'chunked', true,
      'parts', total_parts,
      'publishedAt', payload->>'publishedAt'
    ),
    saved_at
  )
  on conflict (id) do update
    set data = excluded.data,
        updated_at = saved_at;

  return saved_at;
end;
$$;

revoke all on function public.save_site_state(text, jsonb) from public;
grant execute on function public.save_site_state(text, jsonb) to anon, authenticated;

-- ------------------------------------------------------------
-- 2. Anti-spam komentar
-- ------------------------------------------------------------

alter table public.novel_comments
  add column if not exists device_id text;

create index if not exists novel_comments_device_created_idx
  on public.novel_comments (device_id, created_at desc);

-- Hapus versi lama yang belum memeriksa perangkat.
drop function if exists public.submit_comment(text, text, text);

create or replace function public.submit_comment(
  p_novel_id text,
  p_author_name text,
  p_body text,
  p_device_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  clean_name text;
  clean_body text;
  clean_device text;
  new_id uuid;
  link_count integer;
begin
  if p_novel_id is null or length(trim(p_novel_id)) = 0 or length(p_novel_id) > 160 then
    raise exception 'Novel tidak valid';
  end if;

  clean_device := trim(coalesce(p_device_id, ''));
  if length(clean_device) < 8 or length(clean_device) > 120 then
    raise exception 'Perangkat tidak valid. Muat ulang aplikasi lalu coba lagi.';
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

  select count(*) into link_count
  from regexp_matches(clean_body, 'https?://', 'gi');
  if link_count > 3 then
    raise exception 'Komentar memuat terlalu banyak tautan';
  end if;

  if exists (
    select 1
    from public.novel_comments
    where device_id = clean_device
      and created_at > now() - interval '30 seconds'
  ) then
    raise exception 'Tunggu 30 detik sebelum mengirim komentar berikutnya';
  end if;

  if exists (
    select 1
    from public.novel_comments
    where device_id = clean_device
      and created_at > now() - interval '10 minutes'
      and lower(body) = lower(clean_body)
  ) then
    raise exception 'Komentar yang sama baru saja dikirim';
  end if;

  if (
    select count(*)
    from public.novel_comments
    where device_id = clean_device
      and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'Batas komentar per jam tercapai. Coba lagi nanti.';
  end if;

  insert into public.novel_comments (novel_id, author_name, body, status, device_id)
  values (trim(p_novel_id), clean_name, clean_body, 'pending', clean_device)
  returning id into new_id;

  return jsonb_build_object('ok', true, 'id', new_id, 'status', 'pending');
end;
$$;

revoke all on function public.submit_comment(text, text, text, text) from public;
grant execute on function public.submit_comment(text, text, text, text) to anon, authenticated;
