from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..db import get_db
from ..schemas import OrderCreate, OrderOut
from ..security import get_current_user, require_role
from ..websocket import ConnectionManager, get_manager

router = APIRouter(prefix="/orders", tags=["orders"])


def _now() -> datetime:
    return datetime.now(timezone.utc)


async def _pick_rider_id(db) -> str | None:
    rider = await db.riders.find_one({})
    if rider is None:
        return None
    return rider["_id"]


@router.post("", response_model=OrderOut)
async def create_order(payload: OrderCreate, user=Depends(get_current_user), manager: ConnectionManager = Depends(get_manager)):
    db = get_db()

    primary = await db.restaurants.find_one({"_id": payload.primary_restaurant_id})
    if primary is None:
        raise HTTPException(status_code=400, detail="Primary restaurant not found")

    for rid in payload.secondary_restaurant_ids:
        if await db.restaurants.find_one({"_id": rid}) is None:
            raise HTTPException(status_code=400, detail=f"Secondary restaurant not found: {rid}")

    rider_id = await _pick_rider_id(db)

    order_id = str(uuid4())
    doc = {
        "_id": order_id,
        "user_id": user["id"],
        "rider_id": rider_id,
        "primary_restaurant_id": payload.primary_restaurant_id,
        "secondary_restaurant_ids": payload.secondary_restaurant_ids,
        "customer_location": payload.customer_location.model_dump(),
        "status": "created",
        "created_at": _now(),
    }

    await db.orders.insert_one(doc)

    if rider_id is not None:
        await db.riders.update_one({"_id": rider_id}, {"$inc": {"active_stops": 1}})

    await manager.broadcast_json({"type": "order.created", "order": doc})
    return doc


@router.get("/{order_id}", response_model=OrderOut)
async def get_order(order_id: str, user=Depends(get_current_user)):
    db = get_db()
    doc = await db.orders.find_one({"_id": order_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Order not found")

    if user.get("role") != "admin" and doc.get("user_id") != user.get("id"):
        raise HTTPException(status_code=403, detail="Forbidden")

    return doc


@router.get("", response_model=list[OrderOut])
async def list_orders(_admin=Depends(require_role("admin"))):
    db = get_db()
    docs = await db.orders.find({}).sort("created_at", -1).to_list(length=500)
    return docs


class OrderStatusUpdate(BaseModel):
    status: str


@router.patch("/{order_id}/status", response_model=OrderOut)
async def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    _admin=Depends(require_role("admin")),
    manager: ConnectionManager = Depends(get_manager),
):
    db = get_db()
    await db.orders.update_one({"_id": order_id}, {"$set": {"status": payload.status}})
    doc = await db.orders.find_one({"_id": order_id})
    if doc is None:
        raise HTTPException(status_code=404, detail="Order not found")

    await manager.broadcast_json({"type": "order.updated", "order": doc})
    return doc
