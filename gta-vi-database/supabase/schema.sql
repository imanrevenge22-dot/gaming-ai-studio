-- EmiX.VI community garage: run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(),
  constraint username_format check (username ~ '^[A-Za-z0-9_]{3,24}$')
);
create unique index if not exists profiles_username_lower_uq on public.profiles (lower(username));

create table if not exists public.vehicle_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  username text not null,
  title text not null check (char_length(title) between 2 and 70),
  description text not null default '' check (char_length(description) <= 500),
  image_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists vehicle_submissions_status_created_idx on public.vehicle_submissions(status,created_at desc);
create index if not exists vehicle_submissions_user_created_idx on public.vehicle_submissions(user_id,created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, username)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'username',''),
      'player_' || substr(replace(new.id::text,'-',''),1,10)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.vehicle_submissions enable row level security;

drop policy if exists "profile read self" on public.profiles;
create policy "profile read self" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
drop policy if exists "profile update self" on public.profiles;
create policy "profile update self" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = 'user');

drop policy if exists "approved gallery public" on public.vehicle_submissions;
create policy "approved gallery public" on public.vehicle_submissions for select to anon, authenticated
using (status = 'approved');
drop policy if exists "user reads own submissions" on public.vehicle_submissions;
create policy "user reads own submissions" on public.vehicle_submissions for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "user submits own pending" on public.vehicle_submissions;
create policy "user submits own pending" on public.vehicle_submissions for insert to authenticated
with check (user_id = auth.uid() and status = 'pending' and username = (select username from public.profiles where id = auth.uid()));
drop policy if exists "admin updates submissions" on public.vehicle_submissions;
create policy "admin updates submissions" on public.vehicle_submissions for update to authenticated
using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('vehicle-submissions','vehicle-submissions',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "upload own vehicle photos" on storage.objects;
create policy "upload own vehicle photos" on storage.objects for insert to authenticated
with check (
  bucket_id = 'vehicle-submissions'
  and (storage.foldername(name))[1] = auth.uid()::text
);
drop policy if exists "read own or admin vehicle photos" on storage.objects;
create policy "read own or admin vehicle photos" on storage.objects for select to authenticated
using (
  bucket_id = 'vehicle-submissions'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);
drop policy if exists "admin deletes vehicle photos" on storage.objects;
create policy "admin deletes vehicle photos" on storage.objects for delete to authenticated
using (bucket_id = 'vehicle-submissions' and public.is_admin());

-- After registering your own account, promote it manually in SQL Editor:
-- update public.profiles set role='admin' where lower(username)=lower('YOUR_USERNAME');
