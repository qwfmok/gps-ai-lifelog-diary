from asyncio import to_thread
from datetime import date, datetime, time, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from pydantic import TypeAdapter

from app.core.auth import require_user_id
from app.db.supabase import supabase
from app.schemas.stay_point import StayPointResponse
from app.services.campus_places import resolve_campus_place
from app.services.place_inference import enrich_stays_with_places
from app.services.stay_points import detect_stay_points
from app.services.activity_confirmation import attach_activity_confirmations

router = APIRouter(prefix="/api/stay-points", tags=["stay-points"])

KST = timezone(timedelta(hours=9))
datetime_adapter = TypeAdapter(datetime)


async def build_daily_stays(
    target_date: date,
    user_id: str,
    *,
    include_place_candidates: bool = False,
):
    start = datetime.combine(target_date, time.min, tzinfo=KST)
    end = start + timedelta(days=1)

    start_utc = start.astimezone(timezone.utc).isoformat()
    end_utc = end.astimezone(timezone.utc).isoformat()

    locations = []
    page_size = 500
    offset = 0

    while True:
        query = (
            supabase
            .table("location_logs")
            .select("id,latitude,longitude,recorded_at")
            .eq("user_id", user_id)
            .gte("recorded_at", start_utc)
            .lt("recorded_at", end_utc)
            .order("recorded_at")
            .order("id")
            .range(offset, offset + page_size - 1)
        )

        result = await to_thread(query.execute)
        page = result.data
        locations.extend(page)

        if len(page) < page_size:
            break

        offset += page_size

    stays = detect_stay_points(locations)

    # main의 가져온 방문 기록 조회 기능 유지
    visits = []
    offset = 0

    while True:
        visit_query = (
            supabase
            .table("imported_visits")
            .select(
                "id,latitude,longitude,"
                "source_place_name,started_at,ended_at"
            )
            .eq("user_id", user_id)
            .gte("started_at", start_utc)
            .lt("started_at", end_utc)
            .order("started_at")
            .order("id")
            .range(offset, offset + page_size - 1)
        )

        result = await to_thread(visit_query.execute)
        page = result.data
        visits.extend(page)

        if len(page) < page_size:
            break

        offset += page_size

    for visit in visits:
        started_at = datetime_adapter.validate_python(visit["started_at"])
        ended_at = datetime_adapter.validate_python(visit["ended_at"])

        stays.append({
            "anchor_location_id": visit["id"],
            "latitude": visit["latitude"],
            "longitude": visit["longitude"],
            "started_at": visit["started_at"],
            "ended_at": visit["ended_at"],
            "duration_minutes": (
                ended_at - started_at
            ).total_seconds() / 60,
            "point_count": 0,
            "place_name": visit["source_place_name"],
        })

    stays.sort(
        key=lambda stay: datetime_adapter.validate_python(
            stay["started_at"]
        )
    )

    # main의 장소 후보·추론 처리 유지
    enriched_stays = await enrich_stays_with_places(
        stays,
        include_place_candidates=include_place_candidates,
    )

    # 장소 처리 후 교내 건물에 해당하면 표시용 주소 적용
    for stay in enriched_stays:
        campus_place = resolve_campus_place(
            latitude=stay["latitude"],
            longitude=stay["longitude"],
        )

        if campus_place is not None:
            stay["address"] = campus_place

    return await attach_activity_confirmations(
        enriched_stays,
        user_id,
        target_date,
    )


@router.get("", response_model=list[StayPointResponse])
async def get_stay_points(
    target_date: date = Query(..., alias="date"),
    user_id: str = Depends(require_user_id),
):
    return await build_daily_stays(target_date, user_id)