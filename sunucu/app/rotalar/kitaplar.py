from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Response
from sqlalchemy import Select, func, or_, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.bagimliliklar import kutuphaneci_gerekli
from app.canli_bildirim import hazir_bildir
from app.kunye import SINIFLAR, barkod_uret
from app.kutuphane_servisi import KutuphaneServisi
from app.modeller import (
    KapakGirdi,
    KitapCikti,
    KitapDetayCikti,
    KitapEkleGirdi,
    KitapGirdi,
    KitapSayisi,
    NushaCikti,
    NushaGirdi,
    NushaGuncelle,
    Sinif,
    WebKitap,
)
from app.orm_modeller import Kitap, KitapKapagi, Nusha
from app.veritabani import arama_metni, get_db
from app.web_katalog import ara, kapak_indir

router = APIRouter(tags=["Katalog"])
YALNIZ_KUTUPHANECI = [Depends(kutuphaneci_gerekli)]


def kitap_bul(kitap_id: int, db: Session = Depends(get_db)) -> Kitap:
    kitap = db.get(Kitap, kitap_id)
    if kitap is None:
        raise HTTPException(status_code=404, detail="Kitap bulunamadı")
    return kitap


def nusha_bul(nusha_id: int, db: Session = Depends(get_db)) -> Nusha:
    nusha = db.get(Nusha, nusha_id)
    if nusha is None:
        raise HTTPException(status_code=404, detail="Nüsha bulunamadı")
    return nusha


def kaydet(db: Session, cakisma_mesaji: str) -> None:
    """UNIQUE ihlalini 500 yerine anlamlı bir 409'a çevirir."""
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail=cakisma_mesaji) from None


def suz(stmt: Select, kategori: str | None, q: str | None, rafta: bool) -> Select:
    """Liste ve toplam sayı aynı süzgeci kullansın diye tek yerdedir."""
    if kategori:
        stmt = stmt.where(Kitap.kategori == kategori)
    if rafta:
        stmt = stmt.where(Kitap.nushalar.any(Nusha.durum == "rafta"))
    if q:
        aranan = arama_metni(q)
        # autoescape: kullanıcının yazdığı % ve _ joker sayılmaz
        stmt = stmt.where(
            or_(
                func.arama_metni(Kitap.baslik).contains(aranan, autoescape=True),
                func.arama_metni(Kitap.yazar).contains(aranan, autoescape=True),
            )
        )
    return stmt


@router.get("/kitaplar", response_model=list[KitapCikti])
def kitaplari_listele(
    kategori: str | None = None,
    q: str | None = Query(default=None, max_length=100),
    rafta: bool = False,
    sayfa: int = Query(default=1, ge=1, le=100_000),
    boyut: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    # selectinload: her kitabın nüshaları için ayrı sorgu atılmasını önler
    stmt = suz(select(Kitap).options(selectinload(Kitap.nushalar)), kategori, q, rafta)
    stmt = stmt.order_by(Kitap.id).limit(boyut).offset((sayfa - 1) * boyut)
    return db.execute(stmt).scalars().all()


# Sabit yollar /kitaplar/{kitap_id}'den ÖNCE tanımlanmalı; yoksa 422 döner
@router.get("/kitaplar/sayi", response_model=KitapSayisi)
def kitap_sayisi(
    kategori: str | None = None,
    q: str | None = Query(default=None, max_length=100),
    rafta: bool = False,
    db: Session = Depends(get_db),
):
    stmt = suz(select(func.count()).select_from(Kitap), kategori, q, rafta)
    return KitapSayisi(toplam=db.scalar(stmt) or 0)


@router.get("/kitaplar/kategoriler", response_model=list[str])
def kategorileri_listele(db: Session = Depends(get_db)):
    stmt = select(Kitap.kategori).distinct().order_by(Kitap.kategori)
    return db.execute(stmt).scalars().all()


@router.get("/siniflar", response_model=list[Sinif])
def siniflari_listele():
    return [Sinif(kategori=k, dewey=d) for k, d in SINIFLAR.items()]


@router.get(
    "/web-katalog", response_model=list[WebKitap], dependencies=YALNIZ_KUTUPHANECI
)
def webde_ara(q: str = Query(min_length=3, max_length=100)):
    """ISBN, kitap adı ya da yazarla Open Library'de arar."""
    return ara(q.strip())


@router.get("/kitaplar/{kitap_id}", response_model=KitapDetayCikti)
def kitap_detay(kitap: Kitap = Depends(kitap_bul)):
    return kitap


@router.post(
    "/kitaplar",
    response_model=KitapDetayCikti,
    status_code=201,
    dependencies=YALNIZ_KUTUPHANECI,
)
def kitap_ekle(veri: KitapEkleGirdi, db: Session = Depends(get_db)):
    kitap = Kitap(**veri.model_dump(exclude={"nusha_sayisi", "kapak_no"}))
    # Kapak yazma kilidinden ÖNCE iner: ağ beklenirken veritabanı kilitlenmez
    jpeg = kapak_indir(veri.kapak_no) if veri.kapak_no else None
    db.execute(text("BEGIN IMMEDIATE"))
    ilk = KutuphaneServisi(db).siradaki_barkod_sirasi()
    kitap.nushalar = [
        Nusha(barkod=barkod_uret(ilk + i)) for i in range(veri.nusha_sayisi)
    ]
    db.add(kitap)
    try:
        db.flush()  # kitabın kimliği kapaktan önce gerekir
        if jpeg:
            db.add(KitapKapagi(kitap_id=kitap.id, kapak_no=veri.kapak_no, jpeg=jpeg))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Bu ISBN zaten kayıtlı") from None
    return kitap


@router.get("/kitaplar/{kitap_id}/kapak")
def kapak_goster(kitap_id: int, db: Session = Depends(get_db)):
    kapak = db.get(KitapKapagi, kitap_id)
    if kapak is None:
        raise HTTPException(status_code=404, detail="Kitabın yüklenmiş kapağı yok")
    # İstemci adrese kapak numarasını ekler; kapak değişince adres de değişir
    return Response(
        kapak.jpeg,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=604800"},
    )


@router.put(
    "/kitaplar/{kitap_id}/kapak",
    response_model=KitapCikti,
    dependencies=YALNIZ_KUTUPHANECI,
)
def kapak_degistir(
    veri: KapakGirdi, kitap: Kitap = Depends(kitap_bul), db: Session = Depends(get_db)
):
    jpeg = kapak_indir(veri.kapak_no)
    if jpeg is None:
        raise HTTPException(status_code=502, detail="Kapak indirilemedi")
    db.merge(KitapKapagi(kitap_id=kitap.id, kapak_no=veri.kapak_no, jpeg=jpeg))
    db.commit()
    return kitap


@router.delete(
    "/kitaplar/{kitap_id}/kapak", status_code=204, dependencies=YALNIZ_KUTUPHANECI
)
def kapak_kaldir(
    kitap: Kitap = Depends(kitap_bul), db: Session = Depends(get_db)
) -> None:
    """Kitap yeniden çizim kapağını kullanır."""
    kapak = db.get(KitapKapagi, kitap.id)
    if kapak is not None:
        db.delete(kapak)
        db.commit()


@router.put(
    "/kitaplar/{kitap_id}", response_model=KitapCikti, dependencies=YALNIZ_KUTUPHANECI
)
def kitap_guncelle(
    veri: KitapGirdi, kitap: Kitap = Depends(kitap_bul), db: Session = Depends(get_db)
):
    for alan, deger in veri.model_dump().items():
        setattr(kitap, alan, deger)
    kaydet(db, "Bu ISBN zaten kayıtlı")
    return kitap


@router.delete(
    "/kitaplar/{kitap_id}", status_code=204, dependencies=YALNIZ_KUTUPHANECI
)
def kitap_sil(kitap: Kitap = Depends(kitap_bul), db: Session = Depends(get_db)) -> None:
    if any(n.durum == "oduncte" for n in kitap.nushalar):
        raise HTTPException(status_code=409, detail="Aktif ödüncü olan kitap silinemez")
    db.delete(kitap)
    db.commit()


@router.post(
    "/kitaplar/{kitap_id}/nushalar",
    response_model=NushaCikti,
    status_code=201,
    dependencies=YALNIZ_KUTUPHANECI,
)
def nusha_ekle(
    veri: NushaGirdi,
    arka_plan: BackgroundTasks,
    kitap: Kitap = Depends(kitap_bul),
    db: Session = Depends(get_db),
):
    servis = KutuphaneServisi(db)
    nusha = servis.nusha_ekle(kitap.id, veri.barkod)
    hazir_bildir(servis, arka_plan)
    return nusha


@router.get(
    "/nushalar", response_model=list[NushaCikti], dependencies=YALNIZ_KUTUPHANECI
)
def nusha_ara(barkod: str, db: Session = Depends(get_db)):
    """Ödünç formu barkodu nüsha kimliğine bununla çevirir."""
    return db.execute(select(Nusha).where(Nusha.barkod == barkod)).scalars().all()


@router.patch(
    "/nushalar/{nusha_id}", response_model=NushaCikti, dependencies=YALNIZ_KUTUPHANECI
)
def nusha_guncelle(
    veri: NushaGuncelle,
    arka_plan: BackgroundTasks,
    nusha: Nusha = Depends(nusha_bul),
    db: Session = Depends(get_db),
):
    servis = KutuphaneServisi(db)
    nusha = servis.nusha_durumu(nusha, veri.durum)
    hazir_bildir(servis, arka_plan)
    return nusha


@router.delete(
    "/nushalar/{nusha_id}", status_code=204, dependencies=YALNIZ_KUTUPHANECI
)
def nusha_sil(nusha: Nusha = Depends(nusha_bul), db: Session = Depends(get_db)) -> None:
    if nusha.durum == "oduncte":
        raise HTTPException(status_code=409, detail="Ödünçteki nüsha silinemez")
    db.delete(nusha)
    db.commit()
