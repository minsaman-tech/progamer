-- ==========================================================================
-- 프로게이머 키우기: 팀 리그 — Supabase(Postgres) 스키마 초안
-- 상태: 초안, 실제 프로젝트에 적용·시험하지 않았어요.
-- 적용: Supabase 대시보드 > SQL Editor 에 붙여 넣고 실행 (프로젝트를 만든 뒤)
-- 원칙: 클라이언트는 표를 직접 못 고쳐요. 쓰기는 모두 엣지 함수(service_role)가 해요.
-- ==========================================================================

-- 1) 프로필: 계정 하나당 한 줄 (auth.users 의 익명 로그인 사용자)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  team_name text not null check (char_length(team_name) between 2 and 12),
  created_at timestamptz not null default now(),
  banned boolean not null default false
);

-- 2) 팀 스냅샷: 다른 유저가 싸우게 되는 '사진' (가장 최근 것 하나)
create table if not exists public.team_snapshots (
  owner_id uuid primary key references public.profiles(id) on delete cascade,
  snapshot jsonb not null,           -- src/core/types.ts 의 TeamSnapshot
  team_power int not null,           -- 매칭 필터용 (서버가 다시 계산해서 넣음)
  updated_at timestamptz not null default now()
);

-- 3) 시즌별 레이팅 (1:1, 팀전 따로)
create table if not exists public.ratings (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  season int not null,
  mode text not null check (mode in ('solo','team')),
  rating int not null default 1000,
  games int not null default 0,
  wins int not null default 0,
  peak int not null default 1000,
  updated_at timestamptz not null default now(),
  primary key (owner_id, season, mode)
);
create index if not exists ratings_board on public.ratings (season, mode, rating desc);

-- 4) 무한 도전 주간 기록
create table if not exists public.climb_scores (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  week_key date not null,
  best_floor int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (owner_id, week_key)
);
create index if not exists climb_board on public.climb_scores (week_key, best_floor desc);

-- 5) 경기 기록: 상대 찾기 때 발급한 시드와 상대 사진을 서버가 보관 → 결과를 서버가 다시 계산
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('solo','team')),
  season int not null,
  seed bigint not null,
  opponent_id uuid,                  -- 봇이면 null
  opponent_snapshot jsonb not null,
  my_snapshot jsonb,
  win boolean,
  rating_delta int,
  created_at timestamptz not null default now(),
  settled_at timestamptz
);
create index if not exists matches_owner on public.matches (owner_id, created_at desc);

-- 6) 구매 기록: RevenueCat 웹훅이 넣어요. 같은 거래는 한 번만 (primary key)
create table if not exists public.purchases (
  transaction_id text primary key,
  owner_id uuid references public.profiles(id) on delete set null,
  product_id text not null,
  store text not null,               -- app_store | play_store
  status text not null default 'granted', -- granted | refunded
  granted_at timestamptz not null default now(),
  refunded_at timestamptz
);

-- 7) 신고·차단
create table if not exists public.reports (
  id bigserial primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  target_id uuid references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.blocks (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  primary key (owner_id, blocked_id)
);

-- RLS: 읽기는 순위·스냅샷처럼 공개해도 되는 것만, 쓰기는 전부 막음(엣지 함수가 service_role로 씀)
alter table public.profiles enable row level security;
alter table public.team_snapshots enable row level security;
alter table public.ratings enable row level security;
alter table public.climb_scores enable row level security;
alter table public.matches enable row level security;
alter table public.purchases enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

create policy "profiles readable" on public.profiles for select using (true);
create policy "ratings readable" on public.ratings for select using (true);
create policy "climb readable" on public.climb_scores for select using (true);
create policy "own matches" on public.matches for select using (auth.uid() = owner_id);
create policy "own purchases" on public.purchases for select using (auth.uid() = owner_id);
create policy "own blocks" on public.blocks for select using (auth.uid() = owner_id);
-- team_snapshots 는 엣지 함수만 읽어요(상대 찾기). 정책 없음 = 클라이언트 접근 불가.

-- 순위표 조회 (엣지 함수 없이 바로 불러도 되는 읽기 전용 함수)
create or replace function public.leaderboard(p_season int, p_mode text, p_limit int default 50)
returns table(rank bigint, owner_id uuid, team_name text, rating int)
language sql stable as $$
  select row_number() over (order by r.rating desc, r.updated_at asc), r.owner_id, p.team_name, r.rating
  from public.ratings r join public.profiles p on p.id = r.owner_id
  where r.season = p_season and r.mode = p_mode and not p.banned
  order by r.rating desc, r.updated_at asc
  limit p_limit
$$;
