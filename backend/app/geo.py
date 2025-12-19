from __future__ import annotations

import math


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371000.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c


def _to_xy(lat: float, lng: float, ref_lat: float) -> tuple[float, float]:
    x = math.radians(lng) * math.cos(math.radians(ref_lat))
    y = math.radians(lat)
    return x, y


def distance_point_to_segment_m(
    point: tuple[float, float],
    a: tuple[float, float],
    b: tuple[float, float],
) -> float:
    lat_p, lng_p = point
    lat_a, lng_a = a
    lat_b, lng_b = b

    ref_lat = (lat_a + lat_b + lat_p) / 3.0
    px, py = _to_xy(lat_p, lng_p, ref_lat)
    ax, ay = _to_xy(lat_a, lng_a, ref_lat)
    bx, by = _to_xy(lat_b, lng_b, ref_lat)

    abx = bx - ax
    aby = by - ay
    apx = px - ax
    apy = py - ay

    ab2 = abx * abx + aby * aby
    if ab2 == 0:
        # a and b are the same point
        dx = px - ax
        dy = py - ay
        return math.sqrt(dx * dx + dy * dy) * 6371000.0

    t = (apx * abx + apy * aby) / ab2
    t = max(0.0, min(1.0, t))

    cx = ax + t * abx
    cy = ay + t * aby

    dx = px - cx
    dy = py - cy
    return math.sqrt(dx * dx + dy * dy) * 6371000.0


def distance_point_to_polyline_m(point: tuple[float, float], polyline: list[tuple[float, float]]) -> float:
    if len(polyline) == 0:
        return float("inf")
    if len(polyline) == 1:
        lat, lng = polyline[0]
        return haversine_m(point[0], point[1], lat, lng)

    best = float("inf")
    for i in range(len(polyline) - 1):
        best = min(best, distance_point_to_segment_m(point, polyline[i], polyline[i + 1]))
    return best
