-- Newsletter sign-ups and contact-form messages.
-- Visitors can only INSERT (validated by check constraints); only staff can read.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 200),
  source text check (source is null or length(source) <= 40),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 80),
  phone text not null check (length(phone) between 8 and 20),
  email text check (email is null or length(email) <= 200),
  message text not null check (length(message) between 5 and 1500),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

drop policy if exists newsletter_insert_public on public.newsletter_subscribers;
create policy newsletter_insert_public on public.newsletter_subscribers
  for insert to anon, authenticated with check (true);
drop policy if exists newsletter_staff_read on public.newsletter_subscribers;
create policy newsletter_staff_read on public.newsletter_subscribers
  for select to authenticated using ((select public.is_staff()));
drop policy if exists newsletter_staff_delete on public.newsletter_subscribers;
create policy newsletter_staff_delete on public.newsletter_subscribers
  for delete to authenticated using ((select public.is_staff()));

drop policy if exists contact_insert_public on public.contact_messages;
create policy contact_insert_public on public.contact_messages
  for insert to anon, authenticated with check (is_read = false);
drop policy if exists contact_staff_read on public.contact_messages;
create policy contact_staff_read on public.contact_messages
  for select to authenticated using ((select public.is_staff()));
drop policy if exists contact_staff_update on public.contact_messages;
create policy contact_staff_update on public.contact_messages
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists contact_staff_delete on public.contact_messages;
create policy contact_staff_delete on public.contact_messages
  for delete to authenticated using ((select public.is_staff()));
