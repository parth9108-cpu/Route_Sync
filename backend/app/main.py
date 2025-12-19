from __future__ import annotations

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import auth, mr, orders, restaurants, riders
from .seed import seed
from .websocket import manager

app = FastAPI(title="RouteSync API")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def _startup() -> None:
    await seed()

@app.get("/health")
async def health():
    return {"ok": True}

app.include_router(auth.router)
app.include_router(mr.router)
app.include_router(restaurants.router)
app.include_router(riders.router)
app.include_router(orders.router)

@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    finally:
        await manager.disconnect(websocket)
