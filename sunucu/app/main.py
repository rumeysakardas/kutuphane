"""Uygulamanın giriş noktası."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.ayarlar import ayarlar

app = FastAPI(title="Kampüs Kütüphanesi")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[ayarlar.cors_kaynagi],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/saglik")
def saglik() -> dict[str, str]:
    return {"durum": "calisiyor"}
