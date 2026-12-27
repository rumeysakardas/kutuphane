from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.bagimliliklar import uye_gerekli
from app.canli_bildirim import hazir_bildir
from app.kutuphane_servisi import KutuphaneServisi
from app.modeller import RezervasyonCikti, RezervasyonGirdi
from app.orm_modeller import Kullanici, Rezervasyon
from app.veritabani import get_db

router = APIRouter(prefix="/rezervasyonlar", tags=["Rezervasyon"])


@router.post("", response_model=RezervasyonCikti, status_code=201)
def rezervasyon_ekle(
    veri: RezervasyonGirdi,
    uye: Kullanici = Depends(uye_gerekli),
    db: Session = Depends(get_db),
):
    return KutuphaneServisi(db).rezervasyon_ekle(veri.kitap_id, uye.id)


@router.get("/benim", response_model=list[RezervasyonCikti])
def rezervasyonlarim(
    uye: Kullanici = Depends(uye_gerekli), db: Session = Depends(get_db)
):
    stmt = (
        select(Rezervasyon)
        .where(Rezervasyon.kullanici_id == uye.id)
        .order_by(Rezervasyon.id.desc())
    )
    return db.execute(stmt).scalars().all()


@router.delete("/{rez_id}", status_code=204)
def rezervasyon_iptal(
    rez_id: int,
    arka_plan: BackgroundTasks,
    uye: Kullanici = Depends(uye_gerekli),
    db: Session = Depends(get_db),
) -> None:
    servis = KutuphaneServisi(db)
    servis.rezervasyon_iptal(rez_id, uye.id)
    hazir_bildir(servis, arka_plan)
