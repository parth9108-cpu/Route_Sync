from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..schemas import RestaurantCreate, RestaurantOut
from ..security import require_role

router = APIRouter(prefix="/restaurants", tags=["restaurants"])


@router.get("", response_model=list[RestaurantOut])
async def list_restaurants():
    db = get_db()
    docs = await db.restaurants.find({}).to_list(length=500)
    return docs


@router.post("", response_model=RestaurantOut)
async def create_restaurant(payload: RestaurantCreate, _admin=Depends(require_role("admin"))):
    db = get_db()
    doc = {
        "_id": str(uuid4()),
        "name": payload.name,
        "location": payload.location.model_dump(),
        "prep_time_min": payload.prep_time_min,
    }
    await db.restaurants.insert_one(doc)
    return doc


@router.get("/{restaurant_id}", response_model=RestaurantOut)
async def get_restaurant(restaurant_id: str):
    db = get_db()
    doc = await db.restaurants.find_one({"_id": restaurant_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return doc
