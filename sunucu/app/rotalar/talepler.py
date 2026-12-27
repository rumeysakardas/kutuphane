"""Ödünç talepleri: üye ister, kütüphaneci onaylar ya da reddeder."""
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.bagimliliklar import kutuphaneci_gerekli, uye_gerekli
from app.kutuphane_servisi import KutuphaneServisi
from app.modeller import OduncCikti, TalepCikti, TalepGirdi
from app.orm_modeller import Kullanici, Talep
from app.veritabani import get_db

router = APIRouter(prefix="/talepler", tags=["Ödünç talebi"])
YALNIZ_KUTUPHANECI = [Depends(kutuphaneci_gerekli)]


@router.post("", response_model=TalepCikti, status_code=201)
def talep_ekle(
    veri: TalepGirdi,
    uye: Kullanici = Depends(uye_gerekli),
    db: Session = Depends(get_db),
):
    return KutuphaneServisi(db).talep_ekle(veri.kitap_id, uye.id)


@router.get("", response_model=list[TalepCikti], dependencies=YALNIZ_KUTUPHANECI)
def bekleyen_talepler(db: Session = Depends(get_db)):
    """Önce gelen önce görünür."""
    stmt = select(Talep).where(Talep.durum == "bekliyor").order_by(Talep.id)
    return db.execute(stmt).scalars().all()


@router.get("/benim", response_model=list[TalepCikti])
def taleplerim(uye: Kullanici = Depends(uye_gerekli), db: Session = Depends(get_db)):
    stmt = select(Talep).where(Talep.kullanici_id == uye.id).order_by(Talep.id.desc())
    return db.execute(stmt).scalars().all()


@router.post(
    "/{talep_id}/onayla",
    response_model=OduncCikti,
    status_code=201,
    dependencies=YALNIZ_KUTUPHANECI,
)
def talep_onayla(talep_id: int, db: Session = Depends(get_db)):
    return KutuphaneServisi(db).talep_onayla(talep_id)


@router.post(
    "/{talep_id}/reddet", response_model=TalepCikti, dependencies=YALNIZ_KUTUPHANECI
)
def talep_reddet(talep_id: int, db: Session = Depends(get_db)):
    return KutuphaneServisi(db).talep_reddet(talep_id)


@router.delete("/{talep_id}", status_code=204)
def talep_iptal(
    talep_id: int, uye: Kullanici = Depends(uye_gerekli), db: Session = Depends(get_db)
) -> None:
    KutuphaneServisi(db).talep_iptal(talep_id, uye.id)
