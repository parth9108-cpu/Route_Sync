from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class Location(BaseModel):
    lat: float
    lng: float


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: str
    password: str
    role: Literal["user", "rider", "admin"] = "user"


class UserOut(BaseModel):
    id: str = Field(alias="_id")
    email: str
    role: str


class RestaurantCreate(BaseModel):
    name: str
    location: Location
    prep_time_min: float = 12.0


class RestaurantOut(BaseModel):
    id: str = Field(alias="_id")
    name: str
    location: Location
    prep_time_min: float = 12.0


class RiderCreate(BaseModel):
    name: str
    location: Location
    capacity: int = 3


class RiderOut(BaseModel):
    id: str = Field(alias="_id")
    name: str
    location: Location
    capacity: int
    active_stops: int = 0


class OrderCreate(BaseModel):
    primary_restaurant_id: str
    secondary_restaurant_ids: list[str] = []
    customer_location: Location


class OrderOut(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    rider_id: str | None = None
    primary_restaurant_id: str
    secondary_restaurant_ids: list[str]
    customer_location: Location
    status: str
    created_at: datetime
