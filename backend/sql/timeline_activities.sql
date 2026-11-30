begin;

create table if not exists public.timeline_activities (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    activity_date date not null,
    anchor_location_id uuid not null,
    activity_name text not null
        check (char_length(btrim(activity_name)) between 1 and 100),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (user_id, activity_date, anchor_location_id)
);

alter table public.timeline_activities enable row level security;

revoke all on table public.timeline_activities
    from public, anon, authenticated, service_role;

grant select, insert, update, delete
    on table public.timeline_activities
    to service_role;

commit;