create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  nama text not null default '',
  role text not null default 'pending'
    check (role in ('pending', 'super_admin', 'admin_konten', 'panitia_ppdb')),
  aktif boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.app_records (
  collection text not null check (collection in (
    'school_profile', 'teachers', 'facilities', 'programs',
    'extracurriculars', 'achievements', 'news', 'gallery',
    'downloads', 'ppdb_info', 'registrations', 'contact_messages'
  )),
  id text not null,
  data jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.app_records to anon, authenticated;
grant select, update, delete on public.profiles to authenticated;

create index if not exists app_records_collection_order_idx
  on public.app_records (collection, sort_order, created_at desc);

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid() and aktif = true
  limit 1;
$$;

create or replace function public.can_manage_collection(target_collection text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case public.current_app_role()
    when 'super_admin' then true
    when 'admin_konten' then target_collection in (
      'school_profile', 'teachers', 'facilities', 'programs',
      'extracurriculars', 'achievements', 'news', 'gallery',
      'downloads', 'contact_messages'
    )
    when 'panitia_ppdb' then target_collection in ('ppdb_info', 'registrations')
    else false
  end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, nama, role, aktif)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nama', ''),
    'pending',
    false
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

grant execute on function public.current_app_role() to anon, authenticated;
grant execute on function public.can_manage_collection(text) to anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.app_records enable row level security;

drop policy if exists "profiles_read_self_or_super_admin" on public.profiles;
create policy "profiles_read_self_or_super_admin"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.current_app_role() = 'super_admin');

drop policy if exists "profiles_update_super_admin" on public.profiles;
create policy "profiles_update_super_admin"
  on public.profiles for update to authenticated
  using (public.current_app_role() = 'super_admin')
  with check (public.current_app_role() = 'super_admin');

drop policy if exists "profiles_delete_super_admin" on public.profiles;
create policy "profiles_delete_super_admin"
  on public.profiles for delete to authenticated
  using (public.current_app_role() = 'super_admin');

drop policy if exists "app_records_read_public_or_role" on public.app_records;
create policy "app_records_read_public_or_role"
  on public.app_records for select to anon, authenticated
  using (
    collection in (
      'school_profile', 'teachers', 'facilities', 'programs',
      'extracurriculars', 'achievements', 'news', 'gallery',
      'downloads', 'ppdb_info'
    )
    or public.can_manage_collection(collection)
  );

drop policy if exists "app_records_insert_public_forms_or_role" on public.app_records;
create policy "app_records_insert_public_forms_or_role"
  on public.app_records for insert to anon, authenticated
  with check (
    collection in ('contact_messages', 'registrations')
    or public.can_manage_collection(collection)
  );

drop policy if exists "app_records_update_role" on public.app_records;
create policy "app_records_update_role"
  on public.app_records for update to authenticated
  using (public.can_manage_collection(collection))
  with check (public.can_manage_collection(collection));

drop policy if exists "app_records_delete_role" on public.app_records;
create policy "app_records_delete_role"
  on public.app_records for delete to authenticated
  using (public.can_manage_collection(collection));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-images',
  'school-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "school_images_public_read" on storage.objects;
create policy "school_images_public_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'school-images');

drop policy if exists "school_images_admin_upload" on storage.objects;
create policy "school_images_admin_upload"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'school-images'
    and public.current_app_role() in ('super_admin', 'admin_konten')
  );

drop policy if exists "school_images_admin_update" on storage.objects;
create policy "school_images_admin_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'school-images'
    and public.current_app_role() in ('super_admin', 'admin_konten')
  )
  with check (
    bucket_id = 'school-images'
    and public.current_app_role() in ('super_admin', 'admin_konten')
  );

drop policy if exists "school_images_admin_delete" on storage.objects;
create policy "school_images_admin_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'school-images'
    and public.current_app_role() in ('super_admin', 'admin_konten')
  );
