-- =========================================================
-- Ferahla.com — Supabase şeması
-- Tablolar: hosts, retreats, bookings, host_applications
-- Güvenlik: RLS açık. Ziyaretçi (anon) yalnızca yayındaki
-- inzivaları okuyabilir; rezervasyon ve başvuruları yalnızca
-- ekleyebilir (okuyamaz / güncelleyemez / silemez).
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- HOSTS (eğitmen / tesis) ----------
create table if not exists public.hosts (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  title       text,                      -- ör. "E-RYT 500 Yoga Eğitmeni"
  bio         text,
  avatar_url  text,
  years_experience int,
  created_at  timestamptz not null default now()
);

-- ---------- RETREATS (inzivalar) ----------
create table if not exists public.retreats (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  region        text not null check (region in
                  ('Kazdağları','Bodrum / Muğla','Antalya / Kaş','Şile / Sapanca','Kapadokya','Urla','İzmir / Ege','Trakya / Kırklareli','İstanbul','Yurt Dışı','Online')),
  location      text,
  theme         text not null check (theme in
                  ('Yoga & Meditasyon','Nefes & Detoks','Sessizlik İnzivası','Doğa & Yürüyüş','Longevity',
                   'Kitap & Okuma Kampı','Sanat, Seramik & Yazarlık','Dijital Detoks','Ses Banyosu & Müzik',
                   'Dans & Somatik Hareket','Termal, Spa & Hamam','Bağ, Çiftlik & Gastronomi',
                   'Yelken, Sörf & Mavi Yolculuk','Kadın Çemberi & Paylaşım','Aile & Çocuk Doğada')),
  summary       text,
  description   text,
  start_date    date not null,
  duration_days int  not null check (duration_days between 1 and 30),
  price_shared  numeric(10,2) not null check (price_shared >= 0),  -- kişi başı, paylaşımlı oda
  price_single  numeric(10,2) not null check (price_single >= 0),  -- kişi başı, tek kişilik oda
  price_note    text,
  capacity      int not null default 12,
  spots_left    int not null default 12,
  rating        numeric(2,1) default 4.8,
  review_count  int default 0,
  cover_url     text,
  diets         text[] not null default '{}',   -- Vegan, Vejetaryen, Glutensiz
  room_types    text[] not null default '{}',   -- Tek Kişilik Oda, Paylaşımlı Oda
  includes      text[] not null default '{}',
  program       jsonb  not null default '[]',   -- [{day:1,title:"",items:[""]}]
  is_featured   boolean not null default false,
  is_published  boolean not null default false,
  host_id       uuid references public.hosts(id) on delete set null,
  created_at    timestamptz not null default now()
);
create index if not exists retreats_published_idx on public.retreats (is_published, start_date);
create index if not exists retreats_host_idx on public.retreats (host_id);

-- ---------- BOOKINGS (ön rezervasyon) ----------
create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  retreat_id    uuid references public.retreats(id) on delete set null,
  retreat_slug  text,             -- fallback veriden gelen rezervasyonlar için
  retreat_title text,
  full_name     text not null check (char_length(full_name) between 3 and 120),
  email         text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone         text not null check (char_length(phone) between 7 and 25),
  room_type     text not null check (room_type in ('shared','single')),
  guests        int  not null check (guests between 1 and 6),
  total_price   numeric(10,2) not null check (total_price >= 0),
  diet_note     text check (char_length(diet_note) <= 1000),
  kvkk_consent  boolean not null check (kvkk_consent = true),
  status        text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at    timestamptz not null default now()
);
create index if not exists bookings_retreat_idx on public.bookings (retreat_id);

-- ---------- HOST APPLICATIONS (eğitmen / tesis başvurusu) ----------
create table if not exists public.host_applications (
  id              uuid primary key default gen_random_uuid(),
  applicant_type  text not null check (applicant_type in ('Eğitmen','Tesis','Katılımcı')),
  full_name       text not null check (char_length(full_name) between 3 and 120),
  email           text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone           text check (char_length(phone) <= 25),
  city            text check (char_length(city) <= 80),
  website         text check (char_length(website) <= 200),
  message         text check (char_length(message) <= 2000),
  kvkk_consent    boolean not null check (kvkk_consent = true),
  status          text not null default 'new' check (status in ('new','reviewing','approved','rejected')),
  created_at      timestamptz not null default now()
);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.hosts             enable row level security;
alter table public.retreats          enable row level security;
alter table public.bookings          enable row level security;
alter table public.host_applications enable row level security;

-- Hosts: herkes okuyabilir (yalnızca yayında inzivası olanlar)
drop policy if exists "hosts_public_read" on public.hosts;
create policy "hosts_public_read" on public.hosts
  for select to anon, authenticated
  using (exists (select 1 from public.retreats r where r.host_id = hosts.id and r.is_published));

-- Retreats: yalnızca yayındakiler okunabilir
drop policy if exists "retreats_public_read" on public.retreats;
create policy "retreats_public_read" on public.retreats
  for select to anon, authenticated
  using (is_published = true);

-- Bookings: yalnızca ekleme (beklemede statüsüyle)
drop policy if exists "bookings_public_insert" on public.bookings;
create policy "bookings_public_insert" on public.bookings
  for insert to anon, authenticated
  with check (status = 'pending' and kvkk_consent = true);

-- Host applications: yalnızca ekleme
drop policy if exists "host_applications_public_insert" on public.host_applications;
create policy "host_applications_public_insert" on public.host_applications
  for insert to anon, authenticated
  with check (status = 'new' and kvkk_consent = true);

-- Tablo yetkileri (RLS ile birlikte çalışır)
grant select on public.hosts, public.retreats to anon, authenticated;
grant insert on public.bookings, public.host_applications to anon, authenticated;


-- =========================================================
-- FAZ 1 EKLENTİLERİ: Galeri, Dahil Olmayanlar, Bülten, Admin
-- =========================================================
alter table public.retreats
  add column if not exists gallery_urls text[] not null default '{}',
  add column if not exists excludes text[] not null default '{}',
  add column if not exists level text default 'Her Seviye',
  add column if not exists transport_note text;

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  kvkk_consent boolean not null default true check (kvkk_consent = true),
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "newsletter_public_insert" on public.newsletter_subscribers;
create policy "newsletter_public_insert" on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (kvkk_consent = true);

grant insert on public.newsletter_subscribers to anon, authenticated;

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "hosts_admin_all" on public.hosts;
create policy "hosts_admin_all" on public.hosts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "retreats_admin_all" on public.retreats;
create policy "retreats_admin_all" on public.retreats
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "bookings_admin_all" on public.bookings;
create policy "bookings_admin_all" on public.bookings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "host_applications_admin_all" on public.host_applications;
create policy "host_applications_admin_all" on public.host_applications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "newsletter_admin_all" on public.newsletter_subscribers;
create policy "newsletter_admin_all" on public.newsletter_subscribers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.hosts, public.retreats, public.bookings, public.host_applications, public.newsletter_subscribers to authenticated;


-- =========================================================
-- FAZ 2 EKLENTİLERİ: Eğitmen Profili & Katılımcı Yorumları
-- =========================================================
alter table public.hosts
  add column if not exists slug text unique,
  add column if not exists city text,
  add column if not exists specialties text[] not null default '{}',
  add column if not exists certifications text[] not null default '{}';

create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  retreat_id   uuid references public.retreats(id) on delete cascade,
  retreat_slug text not null,
  author_name  text not null check (char_length(author_name) between 2 and 80),
  rating       int  not null check (rating between 1 and 5),
  comment      text not null check (char_length(comment) between 10 and 1200),
  is_published boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists reviews_retreat_idx on public.reviews (retreat_slug, is_published);

alter table public.reviews enable row level security;

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated using (is_published = true);

drop policy if exists "reviews_public_insert" on public.reviews;
create policy "reviews_public_insert" on public.reviews
  for insert to anon, authenticated with check (is_published = false);

drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all" on public.reviews
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

grant select, insert on public.reviews to anon, authenticated;
grant update, delete on public.reviews to authenticated;


-- =========================================================
-- CONCIERGE ONBOARDING: Taslak Önizleme & Tek Tıkla Onay
-- =========================================================
alter table public.retreats
  add column if not exists preview_token text not null default encode(gen_random_bytes(6), 'hex');

create or replace function public.get_retreat_preview(p_slug text, p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  res jsonb;
begin
  select to_jsonb(r.*) || jsonb_build_object(
    'hosts', (select to_jsonb(h.*) from public.hosts h where h.id = r.host_id)
  )
  into res
  from public.retreats r
  where r.slug = p_slug
    and (r.is_published = true or (p_token is not null and r.preview_token = p_token))
  limit 1;
  return res;
end;
$$;

grant execute on function public.get_retreat_preview(text, text) to anon, authenticated;

create or replace function public.submit_preview_feedback(
  p_slug text,
  p_token text,
  p_action text,
  p_note text default null,
  p_contact text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_retreat public.retreats%rowtype;
  v_host_name text;
begin
  select * into v_retreat
  from public.retreats
  where slug = p_slug and preview_token = p_token
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Geçersiz önizleme bağlantısı.');
  end if;

  select name into v_host_name from public.hosts where id = v_retreat.host_id;

  if p_action = 'approve' then
    update public.retreats set is_published = true where id = v_retreat.id;
    insert into public.host_applications (applicant_type, full_name, email, message, kvkk_consent, status)
    values (
      'Eğitmen',
      coalesce(v_host_name, v_retreat.title),
      coalesce(nullif(trim(p_contact), ''), 'onay@ferahla.com'),
      '[Taslak Onaylandı ve Yayınlandı] ' || v_retreat.title || coalesce(' — Not: ' || nullif(trim(p_note), ''), ''),
      true,
      'approved'
    );
    return jsonb_build_object('ok', true, 'published', true);
  elsif p_action = 'request_changes' then
    insert into public.host_applications (applicant_type, full_name, email, message, kvkk_consent, status)
    values (
      'Eğitmen',
      coalesce(v_host_name, v_retreat.title),
      coalesce(nullif(trim(p_contact), ''), 'duzenleme@ferahla.com'),
      '[Taslak Düzenleme Talebi: ' || v_retreat.slug || '] ' || coalesce(nullif(trim(p_note), ''), 'Detaylı bilgi bekliyor.'),
      true,
      'new'
    );
    return jsonb_build_object('ok', true, 'published', false);
  end if;

  return jsonb_build_object('ok', false, 'error', 'Geçersiz işlem.');
end;
$$;

grant execute on function public.submit_preview_feedback(text, text, text, text, text) to anon, authenticated;

-- Private admin-only table for organizer contact emails & source URLs (KVKK compliant)
create table if not exists public.draft_outreach_contacts (
  id              uuid primary key default gen_random_uuid(),
  retreat_id      uuid not null unique references public.retreats(id) on delete cascade,
  organizer_email text not null,
  source_url      text not null,
  theme           text,
  created_at      timestamptz not null default now()
);

alter table public.draft_outreach_contacts enable row level security;

drop policy if exists "Admins manage outreach contacts" on public.draft_outreach_contacts;
create policy "Admins manage outreach contacts"
  on public.draft_outreach_contacts
  for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

