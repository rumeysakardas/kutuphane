"""Uygulamanın giriş noktası."""
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from app.ayarlar import ayarlar
from app.canli_bildirim import yonetici
from app.guvenlik_katmani import guvenlik_basliklari
from app.rotalar import auth, kitaplar, oduncler, rezervasyonlar
from app.veritabani import Base, engine


@asynccontextmanager
async def yasam_dongusu(_app: FastAPI) -> AsyncGenerator[None, None]:
    Base.metadata.create_all(engine)  # eksik tabloları açılışta oluşturur
    yield


app = FastAPI(title="Kampüs Kütüphanesi", lifespan=yasam_dongusu)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[ayarlar.cors_kaynagi],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.middleware("http")(guvenlik_basliklari)
app.include_router(auth.router)
app.include_router(kitaplar.router)
app.include_router(oduncler.router)
app.include_router(rezervasyonlar.router)


@app.websocket("/ws")
async def canli_bildirim(ws: WebSocket) -> None:
    await yonetici.dinle(ws)


@app.get("/saglik")
def saglik() -> dict[str, str]:
    return {"durum": "calisiyor"}
