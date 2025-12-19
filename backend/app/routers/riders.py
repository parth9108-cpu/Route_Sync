from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..db import get_db
from ..schemas import Location, RiderCreate, RiderOut
from ..security import require_role

router = APIRouter(prefix="/riders", tags=["riders"])


@router.get("", response_model=list[RiderOut])
async def list_riders():
    db = get_db()
    docs = await db.riders.find({}).to_list(length=500)
    return docs


@router.post("", response_model=RiderOut)
async def create_rider(payload: RiderCreate, _admin=Depends(require_role("admin"))):
    db = get_db()
    doc = {
        "_id": str(uuid4()),
        "name": payload.name,
        "location": payload.location.model_dump(),
        "capacity": payload.capacity,
        "active_stops": 0,
    }
    await db.riders.insert_one(doc)
    return doc


class RiderLocationUpdate(BaseModel):
    location: Location


@router.patch("/{rider_id}/location", response_model=RiderOut)
async def update_rider_location(rider_id: str, payload: RiderLocationUpdate, _admin=Depends(require_role("admin"))):
    db = get_db()
    await db.riders.update_one({"_id": rider_id}, {"$set": {"location": payload.location.model_dump()}})
    doc = await db.riders.find_one({"_id": rider_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Rider not found")
    return doc
