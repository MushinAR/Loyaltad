-- Users table (wallet-based auth)
create table if not exists public.users (
  id uuid default gen_random_uuid() primary key,
  wallet_address text unique not null,
  display_name text,
  avatar_emoji text default '🧑',
  created_at timestamptz default now()
);

-- Missions table
create table if not exists public.missions (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  emoji text default '🎯',
  tokens_reward integer not null,
  mission_type text not null check (mission_type in ('daily', 'weekly', 'one_time')),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- User missions completions
create table if not exists public.user_missions (
  id uuid default gen_random_uuid() primary key,
  wallet_address text not null references public.users(wallet_address),
  mission_id uuid not null references public.missions(id),
  completed_at timestamptz default now(),
  tx_hash text,
  unique(wallet_address, mission_id)
);

-- Loyalty transactions
create table if not exists public.loyalty_transactions (
  id uuid default gen_random_uuid() primary key,
  wallet_address text not null,
  business_address text,
  business_name text,
  type text not null check (type in ('mint', 'redeem', 'mission')),
  amount integer not null,
  reward_id text,
  tx_hash text,
  created_at timestamptz default now()
);

-- Loyalty prizes (per business)
create table if not exists public.loyalty_prizes (
  id uuid default gen_random_uuid() primary key,
  business_address text not null,
  name text not null,
  description text,
  token_cost integer not null,
  emoji text default '🎁',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Loyalty rules (per business)
create table if not exists public.loyalty_rules (
  id uuid default gen_random_uuid() primary key,
  business_address text not null,
  name text not null,
  description text,
  tokens_reward integer not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Seed missions
insert into public.missions (title, description, emoji, tokens_reward, mission_type) values
  ('Primera conexión', 'Conectá tu wallet por primera vez', '🔐', 50, 'one_time'),
  ('Visita diaria', 'Ingresá a la app hoy', '📅', 10, 'daily'),
  ('Primer canje', 'Canjeá tu primer premio', '🎁', 100, 'one_time'),
  ('Explorador', 'Visitá 3 negocios distintos', '🗺️', 200, 'one_time'),
  ('Racha semanal', 'Completá misiones 7 días seguidos', '🔥', 500, 'weekly');

-- Enable RLS
alter table public.users enable row level security;
alter table public.missions enable row level security;
alter table public.user_missions enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.loyalty_prizes enable row level security;
alter table public.loyalty_rules enable row level security;

-- Public read for missions
create policy "missions_public_read" on public.missions for select using (true);
create policy "prizes_public_read" on public.loyalty_prizes for select using (true);

-- Users can read/insert their own data
create policy "users_own" on public.users for all using (true);
create policy "user_missions_own" on public.user_missions for all using (true);
create policy "transactions_own" on public.loyalty_transactions for all using (true);
create policy "rules_business" on public.loyalty_rules for all using (true);
