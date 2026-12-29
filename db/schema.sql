-- Run once in Supabase > SQL Editor.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  role text not null default 'member' check (role in ('member','admin')));

create function public.new_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id, left(coalesce(new.raw_user_meta_data->>'name',''),50));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.new_profile();

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create table public.announcements (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now());
create table public.resources (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (url ~* '^https://' and char_length(url) <= 2000),
  pillar text not null check (pillar in ('learn','build','secure')),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now());
create table public.projects (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  details text not null check (char_length(details) between 1 and 2000),
  status text not null default 'idea' check (status in ('idea','building','done')),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now());
create table public.lessons (
  id bigint generated always as identity primary key,
  title text not null, pillar text not null check (pillar in ('learn','build','secure')),
  summary text not null, position int not null);
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  lesson_id bigint not null references public.lessons on delete cascade,
  primary key (user_id, lesson_id));

-- Row level security: the real access control. The browser is never trusted.
alter table public.profiles enable row level security;
alter table public.announcements enable row level security;
alter table public.resources enable row level security;
alter table public.projects enable row level security;
alter table public.lessons enable row level security;
alter table public.progress enable row level security;

revoke all on public.profiles, public.announcements, public.resources, public.projects, public.lessons, public.progress from anon, authenticated;
grant select on public.profiles, public.lessons to authenticated;
grant select, insert, delete on public.announcements, public.resources, public.projects, public.progress to authenticated;
grant update (status) on public.projects to authenticated;

create policy own_profile on public.profiles for select to authenticated using (id = auth.uid());
create policy read_lessons on public.lessons for select to authenticated using (true);
create policy own_progress on public.progress to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy read on public.announcements for select to authenticated using (true);
create policy add on public.announcements for insert to authenticated with check (public.is_admin() and created_by = auth.uid());
create policy remove on public.announcements for delete to authenticated using (public.is_admin());
create policy read on public.resources for select to authenticated using (true);
create policy add on public.resources for insert to authenticated with check (public.is_admin() and created_by = auth.uid());
create policy remove on public.resources for delete to authenticated using (public.is_admin());
create policy read on public.projects for select to authenticated using (true);
create policy add on public.projects for insert to authenticated with check (created_by = auth.uid());
create policy change on public.projects for update to authenticated using (created_by = auth.uid() or public.is_admin());
create policy remove on public.projects for delete to authenticated using (created_by = auth.uid() or public.is_admin());
