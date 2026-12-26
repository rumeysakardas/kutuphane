"""Şifre özetleme ve JWT işlemleri."""
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.ayarlar import ayarlar
from app.orm_modeller import Kullanici


def sifre_ozetle(sifre: str) -> str:
    return bcrypt.hashpw(sifre.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def sifre_dogrula(sifre: str, ozet: str) -> bool:
    girdi = sifre.encode("utf-8")
    # Kayıtta 72 bayttan uzun şifre alınmaz; bcrypt böyle girdide hata fırlatır
    return len(girdi) <= 72 and bcrypt.checkpw(girdi, ozet.encode("utf-8"))


def token_uret(kullanici: Kullanici) -> str:
    bitis = datetime.now(timezone.utc) + timedelta(minutes=ayarlar.token_suresi_dakika)
    return jwt.encode(
        {"sub": str(kullanici.id), "exp": bitis},
        ayarlar.secret_key,
        algorithm="HS256",
    )


def token_dogrula(token: str) -> int:
    """Kullanıcı kimliğini döner; imza ya da süre geçersizse InvalidTokenError."""
    veri = jwt.decode(
        token,
        ayarlar.secret_key,
        algorithms=["HS256"],
        options={"require": ["sub", "exp"]},
    )
    return int(veri["sub"])
