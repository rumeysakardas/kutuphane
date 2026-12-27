"""Uygulamanın giriş noktası."""
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.ayarlar import ayarlar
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
    expose_headers=["Retry-After"],  # tarayıcı bunu ancak izinle okuyabilir
)
app.middleware("http")(guvenlik_basliklari)
app.include_router(auth.router)
app.include_router(kitaplar.router)
app.include_router(oduncler.router)
app.include_router(rezervasyonlar.router)


@app.get("/saglik")
def saglik() -> dict[str, str]:
    return {"durum": "calisiyor"}
