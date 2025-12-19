from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import get_db
from ..geo import distance_point_to_polyline_m
from ..osrm import route

router = APIRouter(prefix="/mr", tags=["mr"])


class RecommendIn(BaseModel):
    primary_restaurant_id: str
    customer_location: dict
    buffer_m: float = 300.0
    tolerance_sec: float = 120.0
    max_wait_sec: float = 300.0


@router.post("/recommendations")
async def recommendations(payload: RecommendIn):
    db = get_db()

    primary = await db.restaurants.find_one({"_id": payload.primary_restaurant_id})
    if primary is None:
        raise HTTPException(status_code=400, detail="Primary restaurant not found")

    p_loc = primary.get("location") or {}
    p_lat = float(p_loc.get("lat"))
    p_lng = float(p_loc.get("lng"))

    c_loc = payload.customer_location or {}
    c_lat = float(c_loc.get("lat"))
    c_lng = float(c_loc.get("lng"))

    base = await route([(p_lat, p_lng), (c_lat, c_lng)])

    candidates = await db.restaurants.find({"_id": {"$ne": payload.primary_restaurant_id}}).to_list(length=500)

    out: list[dict] = []

    for cand in candidates:
        loc = cand.get("location") or {}
        lat = float(loc.get("lat"))
        lng = float(loc.get("lng"))

        corridor_dist = distance_point_to_polyline_m((lat, lng), base.geometry)
        if corridor_dist > payload.buffer_m:
            continue

        detour = await route([(p_lat, p_lng), (lat, lng), (c_lat, c_lng)])
        detour_added = detour.duration_s - base.duration_s
        if detour_added > payload.tolerance_sec:
            continue

        prep_time_min = float(cand.get("prep_time_min", 12.0))
        leg_to_cand = await route([(p_lat, p_lng), (lat, lng)])
        # crude "not too late" check: must be able to reach before food gets too old
        if leg_to_cand.duration_s > prep_time_min * 60.0 + payload.max_wait_sec:
            continue

        out.append(
            {
                "restaurant": {
                    "_id": cand.get("_id"),
                    "name": cand.get("name"),
                    "location": cand.get("location"),
                    "prep_time_min": prep_time_min,
                },
                "base_eta_sec": base.duration_s,
                "new_eta_sec": detour.duration_s,
                "detour_added_sec": detour_added,
                "corridor_distance_m": corridor_dist,
            }
        )

    out.sort(key=lambda x: x["detour_added_sec"])
    return {
        "primary_restaurant_id": payload.primary_restaurant_id,
        "base_eta_sec": base.duration_s,
        "buffer_m": payload.buffer_m,
        "tolerance_sec": payload.tolerance_sec,
        "recommendations": out,
    }
