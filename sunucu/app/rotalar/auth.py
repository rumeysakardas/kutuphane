from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.bagimliliklar import mevcut_kullanici
from app.guvenlik import sifre_dogrula, sifre_ozetle, token_uret
from app.guvenlik_katmani import giris_sinirini_denetle, hatali_giris_kaydet
from app.modeller import KayitGirdi, KullaniciCikti, TokenCikti
from app.orm_modeller import Kullanici
from app.veritabani import get_db

router = APIRouter(prefix="/auth", tags=["Kimlik"])


@router.post("/kayit", response_model=KullaniciCikti, status_code=201)
def kayit(veri: KayitGirdi, db: Session = Depends(get_db)) -> Kullanici:
    # Rol istemciden alınmaz: kayıt olan herkes üyedir
    kullanici = Kullanici(
        kullanici_adi=veri.kullanici_adi,
        sifre_ozeti=sifre_ozetle(veri.sifre),
        rol="uye",
    )
    db.add(kullanici)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409, detail="Bu kullanıcı adı alınmış"
        ) from None
    return kullanici


@router.post(
    "/token",
    response_model=TokenCikti,
    dependencies=[Depends(giris_sinirini_denetle)],
)
def token(
    request: Request,
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> TokenCikti:
    stmt = select(Kullanici).where(Kullanici.kullanici_adi == form.username)
    kullanici = db.execute(stmt).scalar_one_or_none()
    if kullanici is None or not sifre_dogrula(form.password, kullanici.sifre_ozeti):
        hatali_giris_kaydet(request)
        # Hangisinin yanlış olduğu bilerek söylenmez
        raise HTTPException(
            status_code=401,
            detail="Kullanıcı adı ya da şifre hatalı",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenCikti(access_token=token_uret(kullanici))


@router.get("/ben", response_model=KullaniciCikti)
def ben(kullanici: Kullanici = Depends(mevcut_kullanici)) -> Kullanici:
    return kullanici
