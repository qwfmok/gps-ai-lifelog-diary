alter table public.diaries
add column if not exists reflection text not null default ''
check (char_length(reflection) <= 200);