from dataclasses import dataclass
from math import isfinite

from app.services.stay_points import distance_meters


@dataclass(frozen=True)
class CampusPlace:
    name: str
    latitude: float
    longitude: float
    radius_meters: float = 40.0


# 학교 공식 캠퍼스 지도의 대표 좌표.
# 반경 40m는 시연용 임시 판정 범위이며 실제 건물 경계가 아닙니다.
CAMPUS_PLACES = (
    CampusPlace("중앙도서관", 37.282325, 127.901551),
    CampusPlace("학생회관", 37.281172, 127.901204),
    CampusPlace("정의관", 37.280450, 127.900125),
    CampusPlace("창조관", 37.282757, 127.899859),
    CampusPlace("미래관", 37.283152, 127.901507),
    CampusPlace("백운관", 37.283862, 127.898725),
    CampusPlace("청송관", 37.281325, 127.899456),
    CampusPlace("컨버전스홀", 37.282041, 127.900330),
)


def resolve_campus_place(
    latitude: float,
    longitude: float,
) -> str | None:
    if (
        not isfinite(latitude)
        or not isfinite(longitude)
        or not -90 <= latitude <= 90
        or not -180 <= longitude <= 180
    ):
        return None

    nearest_place: CampusPlace | None = None
    nearest_distance = float("inf")

    for place in CAMPUS_PLACES:
        distance = distance_meters(
            latitude,
            longitude,
            place.latitude,
            place.longitude,
        )

        if (
            distance <= place.radius_meters
            and distance < nearest_distance
        ):
            nearest_place = place
            nearest_distance = distance

    if nearest_place is None:
        return None

    return f"연세대학교 미래캠퍼스 {nearest_place.name} 인근"