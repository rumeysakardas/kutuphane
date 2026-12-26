"""Rotaların Depends ile kullandığı kimlik ve rol denetimleri."""
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.guvenlik import token_dogrula
from app.orm_modeller import Kullanici
from app.veritabani import get_db

oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/token")


def mevcut_kullanici(
    token: str = Depends(oauth2), db: Session = Depends(get_db)
) -> Kullanici:
    """401: kim olduğunuz bilinmiyor."""
    try:
        kullanici = db.get(Kullanici, token_dogrula(token))
    except (jwt.InvalidTokenError, ValueError):
        kullanici = None
    if kullanici is None:
        raise HTTPException(
            status_code=401,
            detail="Oturum geçersiz ya da süresi dolmuş",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return kullanici


def kutuphaneci_gerekli(
    kullanici: Kullanici = Depends(mevcut_kullanici),
) -> Kullanici:
    """403: kim olduğunuz belli ama yetkiniz yok."""
    if kullanici.rol != "kutuphaneci":
        raise HTTPException(status_code=403, detail="Bu işlem için yetkiniz yok")
    return kullanici


def uye_gerekli(kullanici: Kullanici = Depends(mevcut_kullanici)) -> Kullanici:
    if kullanici.rol != "uye":
        raise HTTPException(status_code=403, detail="Bu işlem yalnız üyeler içindir")
    return kullanici
