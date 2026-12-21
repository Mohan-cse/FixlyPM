-- =============================================================================
-- FixlyPM — Complete Supabase PostgreSQL Schema, RLS Policies, Triggers & RPCs
-- Run this entire script in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =============================================================================

-- 1. PROFILES TABLE (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'worker', 'admin')),
  full_name text not null,
  email text not null,
  mobile text not null default '',
  address jsonb not null default '{"building":"","street":"","area":"","city":"","pinCode":"","directions":""}'::jsonb,
  created_at timestamptz not null default now()
);

-- Helper: check if current user is admin without triggering RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Helper: check if current worker is assigned to a customer without requiring anon SELECT on bookings
create or replace function public.is_assigned_worker_for_customer(p_customer_id uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.bookings b
    where b.customer_id = p_customer_id and b.worker_id = auth.uid()
  );
$$;

-- 2. SERVICES TABLE
create table if not exists public.services (
  id text primary key,
  name text not null,
  short_description text not null,
  full_description text not null,
  demo_starting_price integer not null default 299,
  estimated_duration text not null default '45 - 90 mins',
  icon_name text not null default 'Wrench',
  popular boolean not null default false,
  common_tasks text[] not null default '{}'
);

alter table public.services add column if not exists common_tasks text[] not null default '{}';

insert into public.services (id, name, short_description, full_description, demo_starting_price, estimated_duration, icon_name, popular, common_tasks)
values
  ('electrician', 'Electrician', 'Wiring fixes, MCB/switchboard repairs, ceiling fans, lighting and power socket installation.', 'Licensed-style electrical services covering circuit troubleshooting, switchboard replacement, inverter hookups, fan installation, and safety checks.', 299, '45 - 90 mins', 'Zap', true, array['Switch & socket repair', 'Ceiling fan installation', 'MCB & fuse check', 'LED lighting setup']),
  ('plumber', 'Plumber', 'Tap & mixer leaks, pipe fittings, sink blockages, flush tank repairs and water line checks.', 'On-demand plumbing repairs for leaking faucets, blocked drains, overhead tank valves, bathroom fittings, and kitchen sink installations.', 279, '45 - 75 mins', 'Droplets', true, array['Tap & mixer replacement', 'Drain unclogging', 'Flush tank repair', 'Pipe leak sealing']),
  ('carpenter', 'Carpenter', 'Door hinges, cabinet locks, wardrobe handles, furniture assembly and woodwork repairs.', 'Precision carpentry work including door alignment, lock replacement, modular furniture assembly, hinge repairs, and shelving installation.', 349, '60 - 120 mins', 'Hammer', true, array['Door lock & latch repair', 'Wardrobe hinge fix', 'Wall shelf mounting', 'Furniture assembly']),
  ('ac-repair', 'AC Repair', 'Split & window AC servicing, cooling diagnostics, filter cleaning and airflow inspection.', 'Complete cooling maintenance including indoor/outdoor unit jet cleaning, thermostat diagnostics, drainage line clearing, and cooling performance check.', 499, '60 - 90 mins', 'Wind', true, array['Foam-jet AC service', 'Water leakage fix', 'Low cooling inspection', 'Noise check']),
  ('cleaning', 'Cleaning', 'Deep kitchen & bathroom cleaning, sofa sanitization, floor scrubbing and move-in cleanup.', 'Thorough residential cleaning packages tailored for bathrooms, kitchens, upholstery, and full-home deep sanitization.', 599, '90 - 180 mins', 'Sparkles', true, array['Bathroom deep clean', 'Kitchen degreasing', 'Sofa & carpet wash', 'Balcony scrubbing']),
  ('painting', 'Painting', 'Interior wall touch-ups, waterproof primer coat, room repainting and texture accents.', 'Clean and reliable residential painting estimates for single-wall touch-ups, dampness priming, and full bedroom or living room repaints.', 899, 'Half-day - 2 days', 'Paintbrush', true, array['Single room repaint', 'Wall crack putty & touch-up', 'Damp wall treatment', 'Door & grille paint']),
  ('appliance-repair', 'Appliance Repair', 'Washing machine, refrigerator, microwave and geyser diagnostics and part replacement.', 'Multi-brand home appliance inspection and repair for front/top-load washers, refrigerators, microwaves, and water heaters.', 399, '60 - 90 mins', 'Wrench', true, array['Washing machine drum/drain fix', 'Fridge cooling check', 'Geyser thermostat repair', 'Microwave heating check']),
  ('pest-control', 'Pest Control', 'Cockroach gel treatment, ant barrier spray, termite inspection and general home protection.', 'Targeted odorless gel and spray treatments for kitchens, bathrooms, and utility areas to manage common household pests.', 699, '60 - 90 mins', 'Bug', true, array['Kitchen cockroach treatment', 'Ant & silverfish control', 'Termite inspection', 'Bedbug spot check']),
  ('ro-purifier', 'RO Water Purifier', 'Filter & membrane replacement, TDS testing, pump pressure check and purifier servicing.', 'Scheduled and emergency water purifier servicing including sediment/carbon filter swaps, RO membrane checks, and TDS calibration.', 349, '45 - 60 mins', 'GlassWater', false, array['Complete filter kit service', 'TDS level testing', 'Booster pump check', 'Leakage & pipe fix']),
  ('home-maintenance', 'Home Maintenance', 'Curtain rods, TV wall mounts, mirror hanging, waterproofing patches and general handyman tasks.', 'Versatile handyman support for everyday household fixes, drilling, mounting hardware, sealant application, and preventive checkups.', 299, '45 - 90 mins', 'Home', false, array['Curtain rod & blind mount', 'TV bracket installation', 'Silicone gap sealing', 'General handyman hour'])
on conflict (id) do update set common_tasks = excluded.common_tasks;

-- 3. WORKER PROFILES TABLE
create table if not exists public.worker_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  service_id text not null references public.services(id),
  profession text not null,
  experience_years integer not null default 1,
  service_area text not null default '',
  city text not null default '',
  description text not null default '',
  skills text[] not null default '{}',
  estimated_price integer not null default 349,
  is_online boolean not null default true,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  avatar_bg text not null default 'bg-electric-600',
  rating numeric(2,1) not null default 5.0,
  review_count integer not null default 0,
  completed_jobs integer not null default 0
);

alter table public.worker_profiles add column if not exists avatar_bg text not null default 'bg-electric-600';
alter table public.worker_profiles add column if not exists service_ids text[] not null default '{}';
alter table public.worker_profiles add column if not exists live_location jsonb;
alter table public.worker_profiles add column if not exists id_proof_name text not null default '';
alter table public.worker_profiles add column if not exists id_proof_data_url text not null default '';
alter table public.worker_profiles add column if not exists trade_cert_name text not null default '';
alter table public.worker_profiles add column if not exists trade_cert_data_url text not null default '';
alter table public.worker_profiles add column if not exists verification_notes text not null default '';
alter table public.worker_profiles add column if not exists whatsapp_alerts_enabled boolean not null default true;

-- 4. BOOKINGS TABLE
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  customer_id uuid not null references public.profiles(id),
  customer_name text not null,
  customer_mobile text not null default '',
  worker_id uuid references public.worker_profiles(id),
  requested_worker_id uuid references public.worker_profiles(id),
  service_id text not null references public.services(id),
  service_name text not null,
  problem_description text not null,
  additional_requirements text not null default '',
  image_attachment_name text not null default '',
  image_data_url text not null default '',
  address jsonb not null,
  scheduled_date date not null,
  scheduled_time text not null,
  is_asap boolean not null default false,
  estimated_service_charge integer not null,
  platform_fee integer not null default 49,
  estimated_price integer not null,
  booking_status text not null default 'Pending' check (
    booking_status in ('Pending','Worker Assigned','Accepted','Worker On The Way','Worker Arrived','Service In Progress','Completed','Cancelled')
  ),
  rejected_by_worker_ids uuid[] not null default '{}',
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.bookings add column if not exists image_attachment_name text not null default '';
alter table public.bookings add column if not exists image_data_url text not null default '';
alter table public.bookings add column if not exists voice_note_data_url text not null default '';
alter table public.bookings add column if not exists callback_requested boolean not null default false;
alter table public.bookings add column if not exists is_emergency boolean not null default false;
alter table public.bookings add column if not exists after_work_photo_data_url text not null default '';
alter table public.bookings add column if not exists final_quote_amount integer not null default 0;
alter table public.bookings add column if not exists quote_notes text not null default '';
alter table public.bookings add column if not exists quote_status text not null default 'none';
alter table public.bookings add column if not exists warranty_days integer not null default 0;
alter table public.bookings add column if not exists rejected_by_worker_ids uuid[] not null default '{}';
alter table public.bookings add column if not exists completion_otp text not null default '';
alter table public.bookings add column if not exists customer_mobile text not null default '';

-- 5. REVIEWS TABLE
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique not null references public.bookings(id) on delete cascade,
  customer_id uuid not null references public.profiles(id),
  customer_name text not null default 'Customer',
  worker_id uuid not null references public.worker_profiles(id),
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

alter table public.reviews add column if not exists customer_name text not null default 'Customer';

-- 6. NOTIFICATIONS TABLE
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  recipient_role text not null default 'customer' check (recipient_role in ('customer', 'worker', 'admin')),
  title text not null,
  message text not null,
  booking_code text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications add column if not exists recipient_role text not null default 'customer';
alter table public.notifications add column if not exists booking_code text;

-- =============================================================================
-- TRIGGERS: User onboarding, role protection & automatic notifications/ratings
-- =============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  safe_role text;
begin
  safe_role := case
    when new.raw_user_meta_data->>'role' = 'worker' then 'worker'
    else 'customer'
  end;

  insert into public.profiles (id, role, full_name, email, mobile)
  values (
    new.id,
    safe_role,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'mobile', '')
  );

  if safe_role = 'worker' then
    insert into public.worker_profiles (
      id, service_id, service_ids, profession, experience_years, service_area, description, skills, is_online
    )
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data->>'service_id', ''), 'electrician'),
      coalesce(
        (select array_agg(x) from jsonb_array_elements_text(new.raw_user_meta_data->'service_ids') as x),
        array[coalesce(nullif(new.raw_user_meta_data->>'service_id', ''), 'electrician')]
      ),
      coalesce(nullif(new.raw_user_meta_data->>'profession', ''), 'Home Service Professional'),
      coalesce((new.raw_user_meta_data->>'experience_years')::int, 1),
      coalesce(nullif(new.raw_user_meta_data->>'service_area', ''), ''),
      coalesce(new.raw_user_meta_data->>'description', ''),
      array[coalesce(nullif(new.raw_user_meta_data->>'profession', ''), 'Home Service')],
      true
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Prevent non-admins from changing their role
create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
  if new.role <> old.role and not public.is_admin() then
    raise exception 'Only admins can change user roles';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- Prevent workers from verifying themselves
create or replace function public.protect_worker_verification()
returns trigger language plpgsql as $$
begin
  if new.verification_status <> old.verification_status and not public.is_admin() then
    raise exception 'Only admins can change verification_status';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_worker_verification on public.worker_profiles;
create trigger trg_protect_worker_verification
  before update on public.worker_profiles
  for each row execute procedure public.protect_worker_verification();

-- Notify customer & matching online workers automatically when booking created
create or replace function public.notify_on_booking_created()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
  values (
    new.customer_id,
    'customer',
    'Booking Request Created',
    format('Your %s booking (%s) is pending confirmation.', new.service_name, new.booking_code),
    new.booking_code
  );

  if new.requested_worker_id is not null then
    insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
    values (
      new.requested_worker_id,
      'worker',
      format('Direct %s Request', new.service_name),
      format('%s in %s (%s).', new.booking_code, coalesce(new.address->>'area', 'your area'), new.scheduled_time),
      new.booking_code
    );
  else
    insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
    select
      wp.id,
      'worker',
      format('New %s Request', new.service_name),
      format('%s in %s (%s).', new.booking_code, coalesce(new.address->>'area', 'your area'), new.scheduled_time),
      new.booking_code
    from public.worker_profiles wp
    where wp.is_online = true
      and (wp.service_id = new.service_id or new.service_id = any(wp.service_ids));
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notify_on_booking_created on public.bookings;
create trigger trg_notify_on_booking_created
  after insert on public.bookings
  for each row execute procedure public.notify_on_booking_created();

-- Update worker average rating on new review
create or replace function public.update_worker_rating_on_review()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.worker_profiles
  set
    rating = round((select avg(rating)::numeric from public.reviews where worker_id = new.worker_id), 1),
    review_count = (select count(*)::int from public.reviews where worker_id = new.worker_id)
  where id = new.worker_id;
  return new;
end;
$$;

drop trigger if exists trg_update_worker_rating on public.reviews;
create trigger trg_update_worker_rating
  after insert on public.reviews
  for each row execute procedure public.update_worker_rating_on_review();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Profiles
drop policy if exists "Read profiles" on public.profiles;
create policy "Read profiles" on public.profiles for select
  using (
    auth.uid() = id
    or public.is_admin()
    or role = 'worker'
    or public.is_assigned_worker_for_customer(id)
  );

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Services
drop policy if exists "Anyone reads services" on public.services;
create policy "Anyone reads services" on public.services for select using (true);

drop policy if exists "Admins manage services" on public.services;
create policy "Admins manage services" on public.services for all
  using (public.is_admin()) with check (public.is_admin());

-- Worker profiles
drop policy if exists "Anyone reads worker profiles" on public.worker_profiles;
create policy "Anyone reads worker profiles" on public.worker_profiles for select using (true);

drop policy if exists "Workers or admins update worker profiles" on public.worker_profiles;
create policy "Workers or admins update worker profiles" on public.worker_profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Bookings
drop policy if exists "Customers create bookings" on public.bookings;
create policy "Customers create bookings" on public.bookings for insert
  with check (auth.uid() = customer_id);

drop policy if exists "Authorized users view bookings" on public.bookings;
create policy "Authorized users view bookings" on public.bookings for select
  using (
    auth.uid() = customer_id
    or auth.uid() = worker_id
    or auth.uid() = requested_worker_id
    or public.is_admin()
    or (
      booking_status = 'Pending'
      and worker_id is null
      and (requested_worker_id is null or requested_worker_id = auth.uid())
      and exists (
        select 1 from public.worker_profiles wp
        where wp.id = auth.uid()
      )
    )
    or (auth.uid() = any(rejected_by_worker_ids))
  );

-- Reviews
drop policy if exists "Anyone reads reviews" on public.reviews;
create policy "Anyone reads reviews" on public.reviews for select using (true);

drop policy if exists "Customer inserts review for completed booking" on public.reviews;
create policy "Customer inserts review for completed booking" on public.reviews for insert
  with check (
    auth.uid() = customer_id
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.customer_id = auth.uid()
        and b.booking_status = 'Completed'
    )
  );

-- Notifications
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select
  using (auth.uid() = recipient_id);

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications" on public.notifications for update
  using (auth.uid() = recipient_id);

-- =============================================================================
-- ATOMIC RPC FUNCTIONS (Safe job claiming & status transitions)
-- =============================================================================

create or replace function public.accept_booking(p_booking_id uuid)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_worker public.worker_profiles;
  v_worker_name text;
  v_updated public.bookings;
begin
  select * into v_worker from public.worker_profiles where id = auth.uid();
  if v_worker is null or not v_worker.is_online then
    raise exception 'Go Online first to accept incoming booking requests.';
  end if;

  select full_name into v_worker_name from public.profiles where id = auth.uid();

  update public.bookings
  set worker_id = auth.uid(),
      booking_status = 'Accepted',
      status_history = status_history || jsonb_build_array(
        jsonb_build_object('status', 'Worker Assigned', 'timestamp', now(), 'note', format('Assigned to %s (%s).', v_worker_name, v_worker.profession)),
        jsonb_build_object('status', 'Accepted', 'timestamp', now(), 'note', format('%s accepted your booking request.', v_worker_name))
      )
  where id = p_booking_id
    and worker_id is null
    and booking_status = 'Pending'
  returning * into v_updated;

  if v_updated is null then
    raise exception 'This booking has already been assigned to a worker or is no longer pending.';
  end if;

  insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
  values (
    v_updated.customer_id,
    'customer',
    'Booking Accepted!',
    format('%s accepted your %s booking (%s).', v_worker_name, v_updated.service_name, v_updated.booking_code),
    v_updated.booking_code
  );

  return v_updated;
end;
$$;

create or replace function public.reject_booking(p_booking_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.worker_profiles where id = auth.uid()) then
    raise exception 'Only registered workers can decline bookings.';
  end if;

  update public.bookings
  set
    requested_worker_id = case when requested_worker_id = auth.uid() then null else requested_worker_id end,
    rejected_by_worker_ids = case
      when not (auth.uid() = any(rejected_by_worker_ids)) then array_append(rejected_by_worker_ids, auth.uid())
      else rejected_by_worker_ids
    end
  where id = p_booking_id and booking_status = 'Pending';
end;
$$;

drop function if exists public.advance_booking_status(uuid, text);
create or replace function public.advance_booking_status(
  p_booking_id uuid,
  p_next_status text,
  p_otp text default null
)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking public.bookings;
  v_expected text;
  v_worker_name text;
  v_note text;
  v_updated public.bookings;
begin
  select * into v_booking from public.bookings where id = p_booking_id and worker_id = auth.uid();
  if v_booking is null then
    raise exception 'Assigned booking not found.';
  end if;

  v_expected := case v_booking.booking_status
    when 'Accepted' then 'Worker On The Way'
    when 'Worker On The Way' then 'Worker Arrived'
    when 'Worker Arrived' then 'Service In Progress'
    when 'Service In Progress' then 'Completed'
    else null
  end;

  if v_expected is null or v_expected <> p_next_status then
    raise exception 'Invalid transition from "%" to "%".', v_booking.booking_status, p_next_status;
  end if;

  if p_next_status = 'Completed' then
    if coalesce(trim(p_otp), '') = '' or trim(p_otp) <> v_booking.completion_otp then
      raise exception 'Invalid Completion OTP. Ask the customer for the 4-digit OTP shown on their booking page.';
    end if;
  end if;

  select full_name into v_worker_name from public.profiles where id = auth.uid();
  v_note := case p_next_status
    when 'Worker On The Way' then format('%s is travelling to your location.', coalesce(v_worker_name, 'Professional'))
    when 'Worker Arrived' then format('%s has arrived at your address.', coalesce(v_worker_name, 'Professional'))
    when 'Service In Progress' then 'Service work is currently in progress.'
    when 'Completed' then 'Service completed and verified with Customer OTP.'
    else format('Status updated to %s.', p_next_status)
  end;

  update public.bookings
  set booking_status = p_next_status,
      status_history = status_history || jsonb_build_object(
        'status', p_next_status,
        'timestamp', now(),
        'note', v_note
      )
  where id = p_booking_id
  returning * into v_updated;

  if p_next_status = 'Completed' then
    update public.worker_profiles set completed_jobs = completed_jobs + 1 where id = auth.uid();
  end if;

  insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
  values (
    v_updated.customer_id,
    'customer',
    format('Booking %s', p_next_status),
    format('Booking %s status is now "%s".', v_updated.booking_code, p_next_status),
    v_updated.booking_code
  );

  return v_updated;
end;
$$;

create or replace function public.cancel_booking(p_booking_id uuid, p_reason text default 'Cancelled by customer')
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking public.bookings;
  v_updated public.bookings;
begin
  select * into v_booking from public.bookings where id = p_booking_id and customer_id = auth.uid();
  if v_booking is null then
    raise exception 'Booking not found.';
  end if;

  if v_booking.booking_status not in ('Pending', 'Worker Assigned', 'Accepted', 'Worker On The Way') then
    raise exception 'Bookings in "%" state cannot be cancelled.', v_booking.booking_status;
  end if;

  update public.bookings
  set booking_status = 'Cancelled',
      status_history = status_history || jsonb_build_object(
        'status', 'Cancelled',
        'timestamp', now(),
        'note', p_reason
      )
  where id = p_booking_id
  returning * into v_updated;

  if v_updated.worker_id is not null then
    insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
    values (
      v_updated.worker_id,
      'worker',
      'Booking Cancelled by Customer',
      format('Booking %s (%s) was cancelled.', v_updated.booking_code, v_updated.service_name),
      v_updated.booking_code
    );
  end if;

  return v_updated;
end;
$$;

create or replace function public.submit_inspection_quote(
  p_booking_id uuid,
  p_amount integer,
  p_notes text default '',
  p_warranty_days integer default 0
)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking public.bookings;
  v_updated public.bookings;
begin
  select * into v_booking from public.bookings where id = p_booking_id and worker_id = auth.uid();
  if v_booking is null then
    raise exception 'Assigned booking not found.';
  end if;

  update public.bookings
  set final_quote_amount = greatest(0, p_amount),
      quote_notes = coalesce(p_notes, ''),
      quote_status = 'submitted',
      warranty_days = greatest(0, p_warranty_days),
      estimated_service_charge = greatest(0, p_amount),
      estimated_price = greatest(0, p_amount),
      status_history = status_history || jsonb_build_object(
        'status', 'Quote Submitted',
        'timestamp', now(),
        'note', format('Inspection quote submitted: Rs %s (%s day warranty).', greatest(0, p_amount), greatest(0, p_warranty_days))
      )
  where id = p_booking_id
  returning * into v_updated;

  insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
  values (
    v_updated.customer_id,
    'customer',
    'Inspection Quote Ready',
    format('Your technician submitted a quote of Rs %s for %s (%s). Please approve on tracking page.', greatest(0, p_amount), v_updated.service_name, v_updated.booking_code),
    v_updated.booking_code
  );

  return v_updated;
end;
$$;

create or replace function public.respond_to_quote(p_booking_id uuid, p_decision text)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking public.bookings;
  v_updated public.bookings;
  v_safe_decision text;
begin
  select * into v_booking from public.bookings where id = p_booking_id and customer_id = auth.uid();
  if v_booking is null then
    raise exception 'Booking not found.';
  end if;

  v_safe_decision := case when p_decision = 'approved' then 'approved' else 'declined' end;

  update public.bookings
  set quote_status = v_safe_decision,
      status_history = status_history || jsonb_build_object(
        'status', case when v_safe_decision = 'approved' then 'Quote Approved' else 'Quote Revision Requested' end,
        'timestamp', now(),
        'note', format('Customer %s the inspection quote of Rs %s.', v_safe_decision, v_booking.final_quote_amount)
      )
  where id = p_booking_id
  returning * into v_updated;

  if v_updated.worker_id is not null then
    insert into public.notifications (recipient_id, recipient_role, title, message, booking_code)
    values (
      v_updated.worker_id,
      'worker',
      case when v_safe_decision = 'approved' then 'Quote Approved by Customer' else 'Quote Revision Requested' end,
      format('Customer %s your Rs %s quote for %s.', v_safe_decision, v_updated.final_quote_amount, v_updated.booking_code),
      v_updated.booking_code
    );
  end if;

  return v_updated;
end;
$$;

create or replace function public.submit_after_work_photo(p_booking_id uuid, p_photo_data_url text)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_updated public.bookings;
begin
  update public.bookings
  set after_work_photo_data_url = coalesce(p_photo_data_url, '')
  where id = p_booking_id and worker_id = auth.uid()
  returning * into v_updated;

  if v_updated is null then
    raise exception 'Assigned booking not found.';
  end if;

  return v_updated;
end;
$$;

-- 7. SUPPORT INQUIRIES TABLE (Help, Contact & Issue Emails)
create table if not exists public.support_inquiries (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  user_role text not null default 'guest',
  full_name text not null,
  email text not null,
  mobile text not null default '',
  category text not null default 'General Help & Inquiry',
  booking_code text not null default '',
  subject text not null default '',
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'In Review', 'Resolved')),
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.support_inquiries enable row level security;

drop policy if exists "Anyone submits support inquiry" on public.support_inquiries;
create policy "Anyone submits support inquiry" on public.support_inquiries for insert
  with check (true);

drop policy if exists "Users or admins read support inquiries" on public.support_inquiries;
create policy "Users or admins read support inquiries" on public.support_inquiries for select
  using (public.is_admin() or auth.uid() = user_id);

drop policy if exists "Admins update support inquiries" on public.support_inquiries;
create policy "Admins update support inquiries" on public.support_inquiries for update
  using (public.is_admin());

-- Explicit table & function grants for anon / authenticated roles
grant usage on schema public to anon, authenticated;

grant select on public.services, public.worker_profiles, public.reviews, public.profiles to anon, authenticated;
grant insert on public.support_inquiries to anon, authenticated;
grant select, update on public.support_inquiries to authenticated;
grant insert, update, delete on public.services to authenticated;
grant insert, update on public.profiles, public.worker_profiles to authenticated;
grant select, insert on public.bookings to authenticated;
grant insert on public.reviews to authenticated;
grant select, update on public.notifications to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.accept_booking(uuid) to authenticated;
grant execute on function public.reject_booking(uuid) to authenticated;
grant execute on function public.advance_booking_status(uuid, text, text) to authenticated;
grant execute on function public.cancel_booking(uuid, text) to authenticated;
grant execute on function public.submit_inspection_quote(uuid, integer, text, integer) to authenticated;
grant execute on function public.respond_to_quote(uuid, text) to authenticated;
grant execute on function public.submit_after_work_photo(uuid, text) to authenticated;

-- Enable Realtime safely (idempotent)
do $$
begin
  alter publication supabase_realtime add table public.bookings;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.worker_profiles;
exception when duplicate_object then null;
end $$;
