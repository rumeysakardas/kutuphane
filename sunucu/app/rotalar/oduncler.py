from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.bagimliliklar import kutuphaneci_gerekli, uye_gerekli
from app.canli_bildirim import hazir_bildir
from app.kutuphane_servisi import KutuphaneServisi
from app.modeller import OduncAlGirdi, OduncCikti, OduncGirdi
from app.orm_modeller import Kullanici, Nusha, Odunc
from app.veritabani import get_db

router = APIRouter(prefix="/oduncler", tags=["Ödünç"])
YALNIZ_KUTUPHANECI = [Depends(kutuphaneci_gerekli)]


@router.post(
    "", response_model=OduncCikti, status_code=201, dependencies=YALNIZ_KUTUPHANECI
)
def odunc_ver(veri: OduncGirdi, db: Session = Depends(get_db)):
    return KutuphaneServisi(db).odunc_ver(veri)


@router.get("", response_model=list[OduncCikti], dependencies=YALNIZ_KUTUPHANECI)
def oduncleri_listele(
    gecikmis: bool = False,
    aktif: bool = False,
    barkod: str | None = None,
    sayfa: int = Query(default=1, ge=1, le=100_000),
    boyut: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    stmt = select(Odunc)
    if gecikmis or aktif:
        stmt = stmt.where(Odunc.durum == "aktif")
    if gecikmis:
        stmt = stmt.where(Odunc.son_iade_tarihi < datetime.now().isoformat())
    if barkod:
        stmt = stmt.join(Odunc.nusha).where(Nusha.barkod == barkod)
    stmt = stmt.order_by(Odunc.son_iade_tarihi, Odunc.id)
    stmt = stmt.limit(boyut).offset((sayfa - 1) * boyut)
    return db.execute(stmt).scalars().all()


@router.post("/benim", response_model=OduncCikti, status_code=201)
def odunc_al(
    veri: OduncAlGirdi,
    uye: Kullanici = Depends(uye_gerekli),
    db: Session = Depends(get_db),
):
    """Üye yalnız kendi adına alır; kimliği token'dan gelir."""
    return KutuphaneServisi(db).odunc_al(veri.kitap_id, uye)


@router.get("/benim", response_model=list[OduncCikti])
def odunclerim(uye: Kullanici = Depends(uye_gerekli), db: Session = Depends(get_db)):
    stmt = select(Odunc).where(Odunc.kullanici_id == uye.id).order_by(Odunc.id.desc())
    return db.execute(stmt).scalars().all()


@router.post(
    "/{odunc_id}/iade", response_model=OduncCikti, dependencies=YALNIZ_KUTUPHANECI
)
def iade_al(
    odunc_id: int, arka_plan: BackgroundTasks, db: Session = Depends(get_db)
):
    servis = KutuphaneServisi(db)
    odunc = servis.iade_al(odunc_id)
    hazir_bildir(servis, arka_plan)
    return odunc


@router.post("/{odunc_id}/uzat", response_model=OduncCikti)
def sure_uzat(
    odunc_id: int,
    uye: Kullanici = Depends(uye_gerekli),
    db: Session = Depends(get_db),
):
    return KutuphaneServisi(db).sure_uzat(odunc_id, uye.id)
