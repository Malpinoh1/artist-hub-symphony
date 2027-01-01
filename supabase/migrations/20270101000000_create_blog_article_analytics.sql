create table if not exists public.blog_article_events (
  event_id uuid primary key default gen_random_uuid(),
  slug text not null check (slug ~ '^[a-z0-9-]{1,120}$'),
  event_type text not null check (event_type in ('view', 'share')),
  visitor_hash text not null check (length(visitor_hash) = 64),
  event_date date not null default current_date,
  created_at timestamptz not null default now()
);

create unique index if not exists blog_article_views_unique_daily
  on public.blog_article_events (slug, visitor_hash, event_date)
  where event_type = 'view';

create index if not exists blog_article_events_slug_type_idx
  on public.blog_article_events (slug, event_type);

create index if not exists blog_article_events_visitor_date_idx
  on public.blog_article_events (visitor_hash, event_date)
  where event_type = 'share';

alter table public.blog_article_events enable row level security;
revoke all on table public.blog_article_events from anon, authenticated;
grant all on table public.blog_article_events to service_role;