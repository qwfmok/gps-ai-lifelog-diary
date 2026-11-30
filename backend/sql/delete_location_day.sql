begin;

create or replace function public.delete_location_day(
    p_user_id uuid,
    p_date date
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
    day_start timestamptz;
    day_end timestamptz;
    location_count bigint;
    visit_count bigint;
    note_count bigint;
    activity_count bigint;
begin
    if p_user_id is null or p_date is null then
        raise exception 'user_id and date are required';
    end if;

    day_start := p_date::timestamp at time zone 'Asia/Seoul';
    day_end := (p_date + 1)::timestamp at time zone 'Asia/Seoul';

    delete from public.timeline_activities
    where user_id = p_user_id and activity_date = p_date;
    get diagnostics activity_count = row_count;

    delete from public.timeline_notes
    where user_id = p_user_id
      and stay_started_at >= day_start
      and stay_started_at < day_end;

    get diagnostics note_count = row_count;

    delete from public.imported_visits
    where user_id = p_user_id
      and started_at >= day_start
      and started_at < day_end;

    get diagnostics visit_count = row_count;

    delete from public.location_logs
    where user_id = p_user_id
      and recorded_at >= day_start
      and recorded_at < day_end;

    get diagnostics location_count = row_count;

    return jsonb_build_object(
        'deleted_locations', location_count,
        'deleted_visits', visit_count,
        'deleted_notes', note_count,
        'deleted_activities', activity_count
    );
end;
$$;

revoke all on function public.delete_location_day(uuid, date)
    from public, anon, authenticated;

grant execute on function public.delete_location_day(uuid, date)
    to service_role;

grant delete on table
    public.location_logs,
    public.imported_visits,
    public.timeline_notes
to service_role;

commit;