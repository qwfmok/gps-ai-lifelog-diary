from dataclasses import dataclass
from math import isfinite

from app.services.stay_points import distance_meters


@dataclass(frozen=True)
class CampusPlace:
    name: str
    min_latitude: float
    max_latitude: float
    min_longitude: float
    max_longitude: float


# Bounding rectangles derived from OSM building footprints, 2026-11-30.
# These rectangles include space outside angled or irregular buildings.
# Data: OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
# Source way IDs are recorded beside each rectangle.
BUFFER_METERS = 10.0
CAMPUS_PLACES = (
    CampusPlace("중앙도서관", 37.2821323, 37.2824922, 127.9011819, 127.9019387),  # OSM way 634250483
    CampusPlace("학생회관", 37.2808747, 37.2813270, 127.9007382, 127.9017924),  # OSM way 369388524
    CampusPlace("정의관", 37.2801360, 37.2806969, 127.8996688, 127.9005337),  # OSM way 634250484
    CampusPlace("창조관", 37.2823407, 37.2831215, 127.8991742, 127.9004382),  # OSM way 370302694
    CampusPlace("미래관", 37.2828436, 37.2834648, 127.9010115, 127.9021487),  # OSM way 369573548
    CampusPlace("백운관", 37.2834201, 37.2841299, 127.8983157, 127.8993117),  # OSM way 369573553
    CampusPlace("청송관", 37.2808811, 37.2817021, 127.8988047, 127.8999139),  # OSM way 370302693
    CampusPlace("컨버전스홀", 37.2814560, 37.2823049, 127.8999286, 127.9010067),  # OSM way 1361113874
)


def distance_to_rectangle(latitude: float, longitude: float, place: CampusPlace) -> float:
    nearest_latitude = min(max(latitude, place.min_latitude), place.max_latitude)
    nearest_longitude = min(max(longitude, place.min_longitude), place.max_longitude)
    return distance_meters(latitude, longitude, nearest_latitude, nearest_longitude)


def resolve_campus_place(latitude: float, longitude: float) -> str | None:
    if (
        not isfinite(latitude)
        or not isfinite(longitude)
        or not -90 <= latitude <= 90
        or not -180 <= longitude <= 180
    ):
        return None

    matches = [
        (place, distance_to_rectangle(latitude, longitude, place))
        for place in CAMPUS_PLACES
        if distance_to_rectangle(latitude, longitude, place) <= BUFFER_METERS
    ]

    if not matches:
        return None

    if len(matches) > 1:
        names = ", ".join(place.name for place, _ in matches)
        return f"연세대학교 미래캠퍼스 {names} 인근 (건물 확인 필요)"

    place, distance = matches[0]
    suffix = "" if distance < 0.001 else " 인근"
    return f"연세대학교 미래캠퍼스 {place.name}{suffix}"
