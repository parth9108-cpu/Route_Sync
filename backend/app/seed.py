from __future__ import annotations

from uuid import uuid4

from .db import get_db
from .security import hash_password


async def seed() -> None:
    db = get_db()

    users_count = await db.users.count_documents({})
    if users_count == 0:
        await db.users.insert_many(
            [
                {
                    "_id": str(uuid4()),
                    "email": "admin@routesync.local",
                    "password_hash": hash_password("admin123"),
                    "role": "admin",
                },
                {
                    "_id": str(uuid4()),
                    "email": "user@routesync.local",
                    "password_hash": hash_password("user123"),
                    "role": "user",
                },
            ]
        )

    restaurants_count = await db.restaurants.count_documents({})
    if restaurants_count == 0:
        await db.restaurants.insert_many(
            [
                {
                    "_id": str(uuid4()),
                    "name": "Pizza Palace",
                    "location": {"lat": 40.741, "lng": -73.982},
                    "prep_time_min": 14.0,
                },
                {
                    "_id": str(uuid4()),
                    "name": "Burger House",
                    "location": {"lat": 40.734, "lng": -73.996},
                    "prep_time_min": 12.0,
                },
                {
                    "_id": str(uuid4()),
                    "name": "Noodle Bar",
                    "location": {"lat": 40.725, "lng": -73.993},
                    "prep_time_min": 18.0,
                },
            ]
        )

    riders_count = await db.riders.count_documents({})
    if riders_count == 0:
        await db.riders.insert_many(
            [
                {
                    "_id": str(uuid4()),
                    "name": "Alex",
                    "location": {"lat": 40.744, "lng": -73.991},
                    "capacity": 4,
                    "active_stops": 0,
                },
                {
                    "_id": str(uuid4()),
                    "name": "Sarah",
                    "location": {"lat": 40.732, "lng": -73.985},
                    "capacity": 3,
                    "active_stops": 0,
                },
                {
                    "_id": str(uuid4()),
                    "name": "Ishan",
                    "location": {"lat": 40.726, "lng": -74.002},
                    "capacity": 2,
                    "active_stops": 0,
                },
            ]
        )
