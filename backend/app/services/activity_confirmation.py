from asyncio import to_thread
from datetime import date

from app.db.supabase import supabase
from app.services.campus_places import resolve_campus_place


def activity_suggestions(stay: dict) -> list[dict]:
    campus = resolve_campus_place(
        stay["latitude"],
        stay["longitude"],
    )

    if campus and "건물 확인 필요" in campus:
        return []

    name = (
        campus
        or stay.get("place_name")
        or stay.get("address")
        or ""
    )

    rules = (
        (
            ("도서관",),
            ("공부", "과제", "자료 조사", "독서"),
        ),
        (
            ("학생회관",),
            ("식사", "휴식", "모임"),
        ),
        (
            (
                "정의관",
                "창조관",
                "미래관",
                "백운관",
                "청송관",
                "컨버전스홀",
            ),
            ("수업", "공부", "과제", "회의"),
        ),
        (
            ("카페", "커피"),
            ("음료 마시기", "대화", "공부", "휴식"),
        ),
        (
            ("식당", "음식점"),
            ("식사", "모임"),
        ),
        (
            ("공원",),
            ("산책", "운동", "휴식"),
        ),
    )

    for keywords, labels in rules:
        if any(keyword in name for keyword in keywords):
            return [
                {
                    "name": label,
                    # 추천용 고정값이며 실측한 확률이 아닙니다.
                    "confidence": 0.4,
                    "source": "place_rule",
                }
                for label in labels
            ]

    if campus:
        return []

    return stay.get("activity_candidates", [])


async def attach_activity_confirmations(
    stays: list[dict],
    user_id: str,
    target_date: date,
) -> list[dict]:
    records = []
    offset = 0

    while True:
        query = (
            supabase
            .table("timeline_activities")
            .select("anchor_location_id,activity_name")
            .eq("user_id", user_id)
            .eq("activity_date", target_date.isoformat())
            .order("anchor_location_id")
            .range(offset, offset + 499)
        )

        page = (await to_thread(query.execute)).data
        records.extend(page)

        if len(page) < 500:
            break

        offset += 500

    by_anchor = {
        str(row["anchor_location_id"]): row["activity_name"]
        for row in records
    }

    for stay in stays:
        stay["activity_candidates"] = activity_suggestions(stay)
        stay["confirmed_activity"] = by_anchor.get(
            str(stay.get("anchor_location_id"))
        )

    return stays