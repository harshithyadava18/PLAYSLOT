create extension if not exists pgcrypto;

create type app_role as enum ('customer','admin');
create type booking_status as enum ('pending','confirmed','cancel_requested','cancelled','rescheduled','refunded','completed');
create type payment_status as enum ('pending','success','failed','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role app_role not null default 'customer',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.locations (id uuid primary key default gen_random_uuid(), name text not null unique, city text not null, state text, address text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.sports (id uuid primary key default gen_random_uuid(), name text not null unique, description text, icon text, created_at timestamptz not null default now());
create table public.grounds (id uuid primary key default gen_random_uuid(), location_id uuid not null references public.locations(id) on delete cascade, name text not null, description text, surface text, hourly_price integer not null check(hourly_price >= 0), image_url text, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.ground_sports (ground_id uuid references public.grounds(id) on delete cascade, sport_id uuid references public.sports(id) on delete cascade, primary key (ground_id,sport_id));
create table public.time_slots (id uuid primary key default gen_random_uuid(), ground_id uuid not null references public.grounds(id) on delete cascade, starts_at timestamptz not null, ends_at timestamptz not null, price integer, blocked boolean not null default false, created_at timestamptz not null default now(), unique(ground_id,starts_at), check(ends_at > starts_at));
create table public.add_on_items (id uuid primary key default gen_random_uuid(), name text not null, category text not null check(category in ('equipment','refreshment')), price integer not null check(price >= 0), inventory_quantity integer not null default 0, active boolean not null default true, created_at timestamptz not null default now());
create table public.bookings (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete restrict, ground_id uuid not null references public.grounds(id), slot_id uuid not null references public.time_slots(id), status booking_status not null default 'pending', subtotal integer not null default 0, add_ons_total integer not null default 0, total_amount integer not null default 0, idempotency_key text unique, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(slot_id));
create table public.booking_items (id uuid primary key default gen_random_uuid(), booking_id uuid not null references public.bookings(id) on delete cascade, add_on_id uuid not null references public.add_on_items(id), quantity integer not null default 1 check(quantity > 0), unit_price integer not null check(unit_price >= 0));
create table public.payments (id uuid primary key default gen_random_uuid(), booking_id uuid not null references public.bookings(id) on delete cascade, amount integer not null check(amount >= 0), status payment_status not null default 'pending', demo_method text, transaction_ref text unique, created_at timestamptz not null default now());
create table public.receipts (id uuid primary key default gen_random_uuid(), booking_id uuid not null unique references public.bookings(id) on delete cascade, payment_id uuid not null references public.payments(id), receipt_number text not null unique, created_at timestamptz not null default now());
create table public.reviews (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, ground_id uuid not null references public.grounds(id) on delete cascade, booking_id uuid references public.bookings(id), rating integer not null check(rating between 1 and 5), comment text, created_at timestamptz not null default now(), unique(user_id,booking_id));
create table public.notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, title text not null, message text not null, read boolean not null default false, created_at timestamptz not null default now());
create table public.support_requests (id uuid primary key default gen_random_uuid(), user_id uuid references public.profiles(id) on delete set null, subject text not null, message text not null, status text not null default 'open' check(status in ('open','in_progress','resolved','closed')), response text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.refunds (id uuid primary key default gen_random_uuid(), booking_id uuid not null references public.bookings(id), payment_id uuid not null references public.payments(id), amount integer not null check(amount >= 0), status text not null default 'pending' check(status in ('pending','approved','rejected','processed')), reason text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create index on public.grounds(location_id); create index on public.time_slots(ground_id,starts_at); create index on public.bookings(user_id,created_at); create index on public.support_requests(status);

alter table public.profiles enable row level security;
alter table public.locations enable row level security; alter table public.sports enable row level security; alter table public.grounds enable row level security; alter table public.time_slots enable row level security; alter table public.add_on_items enable row level security; alter table public.bookings enable row level security; alter table public.booking_items enable row level security; alter table public.payments enable row level security; alter table public.receipts enable row level security; alter table public.reviews enable row level security; alter table public.notifications enable row level security; alter table public.support_requests enable row level security; alter table public.refunds enable row level security;

create or replace function public.is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin'); $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name','Player')); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create policy "public read locations" on public.locations for select using(true);
create policy "public read sports" on public.sports for select using(true);
create policy "public read grounds" on public.grounds for select using(active=true or public.is_admin());
create policy "public read slots" on public.time_slots for select using(blocked=false or public.is_admin());
create policy "public read addons" on public.add_on_items for select using(active=true or public.is_admin());
create policy "profiles own read" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role=(select role from public.profiles where id=auth.uid()));
create policy "customer own bookings" on public.bookings for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy "own booking items" on public.booking_items for all using(exists(select 1 from public.bookings b where b.id=booking_id and (b.user_id=auth.uid() or public.is_admin())));
create policy "own payments" on public.payments for select using(exists(select 1 from public.bookings b where b.id=booking_id and b.user_id=auth.uid()) or public.is_admin());
create policy "own receipts" on public.receipts for select using(exists(select 1 from public.bookings b where b.id=booking_id and b.user_id=auth.uid()) or public.is_admin());
create policy "public reviews read" on public.reviews for select using(true); create policy "own reviews write" on public.reviews for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "own notifications" on public.notifications for all using(user_id=auth.uid());
create policy "own support" on public.support_requests for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy "refund admin read" on public.refunds for all using(public.is_admin());

create policy "admin manage locations" on public.locations for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage sports" on public.sports for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage grounds" on public.grounds for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage slots" on public.time_slots for all using(public.is_admin()) with check(public.is_admin());
create policy "admin manage addons" on public.add_on_items for all using(public.is_admin()) with check(public.is_admin());
