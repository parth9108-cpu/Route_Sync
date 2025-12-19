from __future__ import annotations

from dataclasses import dataclass

import httpx

from .config import settings
from .geo import haversine_m


@dataclass(frozen=True)
class RouteResult:
    duration_s: float
    distance_m: float
    geometry: list[tuple[float, float]]


async def route(points: list[tuple[float, float]]) -> RouteResult:
    """Points are (lat,lng). Returns route result.

    Uses OSRM if available, otherwise falls back to haversine-based estimates.
    """

    if len(points) < 2:
        return RouteResult(duration_s=0.0, distance_m=0.0, geometry=points)

    # OSRM expects lon,lat
    coords = ";".join([f"{lng},{lat}" for (lat, lng) in points])
    url = f"{settings.osrm_base_url.rstrip('/')}/route/v1/driving/{coords}"
    params = {"overview": "full", "geometries": "geojson"}

    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()

        routes = data.get("routes") or []
        if not routes:
            raise RuntimeError("No route")

        r0 = routes[0]
        geom = r0.get("geometry", {})
        coords = geom.get("coordinates") or []
        # coords are [lon,lat]
        polyline = [(c[1], c[0]) for c in coords if isinstance(c, list) and len(c) >= 2]
        return RouteResult(
            duration_s=float(r0.get("duration", 0.0)),
            distance_m=float(r0.get("distance", 0.0)),
            geometry=polyline or points,
        )
    except Exception:
        # fallback: rough estimate
        dist = 0.0
        for i in range(len(points) - 1):
            dist += haversine_m(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1])
        # assume avg 25 km/h
        duration_s = dist / (25_000 / 3600)
        return RouteResult(duration_s=duration_s, distance_m=dist, geometry=points)
