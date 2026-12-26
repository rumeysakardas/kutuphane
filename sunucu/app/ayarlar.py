"""Ayarlar ortam değişkenlerinden ya da .env dosyasından okunur."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Ayarlar(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    secret_key: str  # varsayılanı yok: .env eksikse uygulama açılmaz
    veritabani_url: str = "sqlite:///./kutuphane.db"
    cors_kaynagi: str = "http://localhost:5173"
    token_suresi_dakika: int = 60


ayarlar = Ayarlar()
