-- Minesweeper Pro schema for Supabase Auth, Realtime multiplayer, subscriptions, and asset skins.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player',
  avatar_url text,
  city text,
  city_source text check (city_source in ('manual', 'ip', 'hidden')) default 'manual',
  hide_stats boolean not null default false,
  hide_city boolean not null default false,
  is_pro boolean not null default false,
  plan text not null default 'free' check (plan in ('free', 'pro', 'pro-plus')),
  pro_expires_at timestamptz,
  stripe_customer_id text,
  coins integer not null default 0,
  theme text not null default 'light' check (theme in ('light', 'dark', 'high-contrast')),
  created_at timestamptz not null default now()
);

create table if not exists stats (
  user_id uuid primary key references profiles(id) on delete cascade,
  total_wins integer not null default 0,
  total_losses integer not null default 0,
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists game_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  difficulty text not null,
  result text not null check (result in ('won', 'lost')),
  duration_ms integer not null,
  board_seed integer,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists daily_challenges (
  date date primary key,
  seed integer not null,
  config jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists daily_results (
  date date references daily_challenges(date) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  duration_ms integer not null,
  f1_accuracy numeric not null,
  result text not null check (result in ('won', 'lost')),
  reward jsonb not null default '{}',
  created_at timestamptz not null default now(),
  primary key (date, user_id)
);

create table if not exists multiplayer_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references profiles(id) on delete cascade,
  mode text not null check (mode in ('duel', 'battle', 'coop')),
  status text not null check (status in ('waiting', 'playing', 'finished')) default 'waiting',
  seed integer not null,
  players jsonb not null default '[]',
  created_at timestamptz not null default now()
);

do $$
begin
  alter publication supabase_realtime add table multiplayer_rooms;
exception when duplicate_object then null;
end $$;

create table if not exists multiplayer_events (
  id bigint generated always as identity primary key,
  room_id uuid references multiplayer_rooms(id) on delete cascade,
  event_type text not null check (event_type in ('join_room', 'start_game', 'cell_open', 'flag_toggle', 'game_over', 'chat_message', 'sync_state')),
  user_id uuid references profiles(id) on delete cascade,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

do $$
begin
  alter publication supabase_realtime add table multiplayer_events;
exception when duplicate_object then null;
end $$;

create table if not exists skins (
  id text primary key,
  name text not null,
  type text not null check (type in ('board', 'animation', 'sound', 'cursor')),
  price_coins integer not null default 0,
  price_usd numeric,
  css_class text,
  preview_url text,
  is_pro boolean not null default false
);

create table if not exists user_skins (
  user_id uuid references profiles(id) on delete cascade,
  skin_id text references skins(id) on delete cascade,
  equipped boolean not null default false,
  temporary_until timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, skin_id)
);

create table if not exists subscriptions (
  user_id uuid primary key references profiles(id) on delete cascade,
  plan text not null check (plan in ('free', 'pro', 'pro-plus')),
  stripe_subscription_id text,
  status text not null,
  current_period_end timestamptz,
  trial_end timestamptz,
  gift_from uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
