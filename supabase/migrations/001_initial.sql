-- 游戏搭子 · 初始化
-- 在 Supabase SQL Editor 里执行

create extension if not exists "uuid-ossp";

-- ─── 用户表 ───────────────────────────────────────────────
create table public.users (
  id            uuid references auth.users on delete cascade primary key,
  email         text unique not null,
  display_name  text not null,
  avatar_url    text,
  avatar_preset text,                         -- 预设头像 key
  city          text not null default 'Sydney',
  district      text not null default 'CBD',
  skill_mahjong text not null default 'beginner'
    check (skill_mahjong in ('beginner','intermediate','expert')),
  skill_texas   text not null default 'beginner'
    check (skill_texas   in ('beginner','intermediate','expert')),
  bio           text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─── 局表 ────────────────────────────────────────────────
create table public.lobbies (
  id               uuid primary key default uuid_generate_v4(),
  game_type        text not null check (game_type in ('mahjong','texas')),
  title            text not null,
  city             text not null,
  district         text not null,
  max_players      integer not null check (max_players >= 2),
  confirmed_count  integer not null default 1 check (confirmed_count >= 1),
                                              -- 发起人已确认的人数（含线下朋友）
  skill_required   text not null default 'any'
    check (skill_required in ('any','beginner','intermediate','expert')),
  status           text not null default 'open'
    check (status in ('open','locked','finished','cancelled')),
  scheduled_at     timestamptz not null,
  notes            text,
  host_id          uuid references public.users not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ─── 局成员 ──────────────────────────────────────────────
create table public.lobby_members (
  id         uuid primary key default uuid_generate_v4(),
  lobby_id   uuid references public.lobbies on delete cascade not null,
  user_id    uuid references public.users not null,
  joined_at  timestamptz not null default now(),
  unique (lobby_id, user_id)
);

-- ─── 消息 ────────────────────────────────────────────────
create table public.messages (
  id         uuid primary key default uuid_generate_v4(),
  lobby_id   uuid references public.lobbies on delete cascade not null,
  user_id    uuid references public.users not null,
  content    text,
  image_url  text,
  created_at timestamptz not null default now(),
  check (content is not null or image_url is not null)
);

-- ─── 触发器：updated_at ───────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger users_updated_at   before update on public.users
  for each row execute function update_updated_at();
create trigger lobbies_updated_at before update on public.lobbies
  for each row execute function update_updated_at();

-- ─── 触发器：自动锁局（App成员+confirmed_count >= max_players）──
create or replace function auto_lock_lobby()
returns trigger language plpgsql as $$
declare
  lob record;
  cnt integer;
begin
  select * into lob from public.lobbies where id = new.lobby_id;
  select count(*) into cnt from public.lobby_members where lobby_id = new.lobby_id;
  if (lob.confirmed_count + cnt) >= lob.max_players and lob.status = 'open' then
    update public.lobbies set status = 'locked' where id = new.lobby_id;
  end if;
  return new;
end; $$;

create trigger lobby_members_auto_lock after insert on public.lobby_members
  for each row execute function auto_lock_lobby();

-- ─── 过期局自动隐藏（通过 view 实现，不物理删除）────────────
-- 前端查询时加 scheduled_at > now() 即可，无需额外处理

-- ─── 索引 ─────────────────────────────────────────────────
create index idx_lobbies_status_scheduled on public.lobbies (status, scheduled_at);
create index idx_lobbies_city_game        on public.lobbies (city, game_type);
create index idx_lobby_members_lobby      on public.lobby_members (lobby_id);
create index idx_messages_lobby_created   on public.messages (lobby_id, created_at);

-- ─── RLS ──────────────────────────────────────────────────
alter table public.users         enable row level security;
alter table public.lobbies       enable row level security;
alter table public.lobby_members enable row level security;
alter table public.messages      enable row level security;

-- users
create policy "users_select" on public.users for select using (true);
create policy "users_insert" on public.users for insert with check (auth.uid() = id);
create policy "users_update" on public.users for update using (auth.uid() = id);

-- lobbies
create policy "lobbies_select" on public.lobbies for select using (true);
create policy "lobbies_insert" on public.lobbies for insert
  with check (auth.uid() = host_id);
create policy "lobbies_update" on public.lobbies for update
  using (auth.uid() = host_id);

-- lobby_members
create policy "lm_select" on public.lobby_members for select using (true);
create policy "lm_insert" on public.lobby_members for insert
  with check (auth.uid() = user_id);
create policy "lm_delete" on public.lobby_members for delete
  using (auth.uid() = user_id);

-- host kick: 允许 host 删除其他成员
create policy "lm_host_kick" on public.lobby_members for delete
  using (
    exists (
      select 1 from public.lobbies
      where id = lobby_id and host_id = auth.uid()
    )
  );

-- messages：仅局成员可读写
create policy "msg_select" on public.messages for select
  using (
    exists (
      select 1 from public.lobby_members
      where lobby_id = messages.lobby_id and user_id = auth.uid()
    )
  );
create policy "msg_insert" on public.messages for insert
  with check (
    auth.uid() = user_id and
    exists (
      select 1 from public.lobby_members
      where lobby_id = new.lobby_id and user_id = auth.uid()
    )
  );

-- ─── Realtime ──────────────────────────────────────────────
alter publication supabase_realtime add table public.lobbies;
alter publication supabase_realtime add table public.lobby_members;
alter publication supabase_realtime add table public.messages;
