"""Ayarlar ortam değişkenlerinden ya da .env dosyasından okunur."""
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Ayarlar(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    secret_key: str  # varsayılanı yok: .env eksikse uygulama açılmaz
    veritabani_url: str = "sqlite:///./kutuphane.db"
    cors_kaynagi: str = "http://localhost:5173"
    token_suresi_dakika: int = 60
    kurum_kodu: str = Field(default="0061", pattern=r"^\d{4}$")  # barkodun kurum hanesi
    giris_siniri: int = 5  # pencere içinde izin verilen hatalı giriş
    giris_penceresi_saniye: int = 60


ayarlar = Ayarlar()
