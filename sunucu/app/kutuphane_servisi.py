"""Ödünç ve rezervasyon iş kuralları.

Yazan her metot önce yazma kilidini alır: denetim ile kayıt aynı transaction
içindedir, eşzamanlı iki istek sıraya girer. HTTPException fırlatılırsa commit
edilmez; get_db oturumu kapatırken değişiklikler geri alınır.
"""
from datetime import datetime, timedelta

from fastapi import HTTPException
from sqlalchemy import func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.kunye import barkod_oneki, barkod_sirasi, barkod_uret
from app.modeller import OduncGirdi
from app.orm_modeller import Kitap, Kullanici, Nusha, Odunc, Rezervasyon

ODUNC_SURESI = timedelta(days=14)
UZATMA_SURESI = timedelta(days=7)
ODUNC_LIMITI = 3
AKTIF_REZERVASYON = ("bekliyor", "hazir")


class KutuphaneServisi:
    def __init__(self, db: Session) -> None:
        self.db = db

    def _yazma_kilidi(self) -> None:
        self.db.execute(text("BEGIN IMMEDIATE"))

    def _odunc_bul(self, odunc_id: int) -> Odunc:
        odunc = self.db.get(Odunc, odunc_id)
        if odunc is None:
            raise HTTPException(status_code=404, detail="Ödünç kaydı bulunamadı")
        return odunc

    def _bekleyenler(self, kitap_id: int) -> list[Rezervasyon]:
        """Sıradakiler, en eskiden yeniye."""
        stmt = (
            select(Rezervasyon)
            .where(Rezervasyon.kitap_id == kitap_id, Rezervasyon.durum == "bekliyor")
            .order_by(Rezervasyon.id)
        )
        return list(self.db.execute(stmt).scalars())

    def _sirayi_ilerlet(self, kitap_id: int) -> None:
        """Rafa bir nüsha geldi: sıradaki ilk rezervasyon hazır olur."""
        bekleyenler = self._bekleyenler(kitap_id)
        if bekleyenler:
            bekleyenler[0].durum = "hazir"

    def _aktif_rezervasyon(self, kitap_id: int, uye_id: int) -> Rezervasyon | None:
        stmt = select(Rezervasyon).where(
            Rezervasyon.kitap_id == kitap_id,
            Rezervasyon.kullanici_id == uye_id,
            Rezervasyon.durum.in_(AKTIF_REZERVASYON),
        )
        return self.db.execute(stmt).scalars().first()

    def aktif_odunc_sayisi(self, uye_id: int) -> int:
        stmt = (
            select(func.count())
            .select_from(Odunc)
            .where(Odunc.kullanici_id == uye_id, Odunc.durum == "aktif")
        )
        return self.db.scalar(stmt) or 0

    # --- Nüsha ---

    def siradaki_barkod_sirasi(self) -> int:
        stmt = select(func.max(Nusha.barkod)).where(
            Nusha.barkod.like(f"{barkod_oneki()}%"), func.length(Nusha.barkod) == 14
        )
        son = self.db.scalar(stmt)
        return barkod_sirasi(son) + 1 if son else 1

    def nusha_ekle(self, kitap_id: int, barkod: str | None) -> Nusha:
        self._yazma_kilidi()  # aynı sıra numarası iki nüshaya verilmesin
        nusha = Nusha(
            kitap_id=kitap_id,
            barkod=barkod or barkod_uret(self.siradaki_barkod_sirasi()),
        )
        self.db.add(nusha)
        try:
            self.db.flush()
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(
                status_code=409, detail="Bu barkod zaten kayıtlı"
            ) from None
        self._sirayi_ilerlet(kitap_id)
        self.db.commit()
        return nusha

    def nusha_durumu(self, nusha: Nusha, durum: str) -> Nusha:
        self._yazma_kilidi()
        self.db.refresh(nusha)
        if nusha.durum == "oduncte":
            raise HTTPException(status_code=409, detail="Nüsha ödünçte; önce iade alın")
        bulundu = nusha.durum == "kayip" and durum == "rafta"
        nusha.durum = durum
        if bulundu:
            self._sirayi_ilerlet(nusha.kitap_id)
        self.db.commit()
        return nusha

    # --- Ödünç ---

    def odunc_ver(self, veri: OduncGirdi) -> Odunc:
        self._yazma_kilidi()
        nusha = self.db.get(Nusha, veri.nusha_id)
        if nusha is None:
            raise HTTPException(status_code=404, detail="Nüsha bulunamadı")
        uye = self.db.get(Kullanici, veri.kullanici_id)
        if uye is None or uye.rol != "uye":
            raise HTTPException(status_code=404, detail="Üye bulunamadı")
        return self._odunc_kaydet(nusha, uye)

    def odunc_al(self, kitap_id: int, uye: Kullanici) -> Odunc:
        """Self servis: üye raftaki kitabı kendisi alır, uygun nüshayı sistem seçer."""
        self._yazma_kilidi()
        kitap = self.db.get(Kitap, kitap_id)
        if kitap is None:
            raise HTTPException(status_code=404, detail="Kitap bulunamadı")
        self._elinde_olmamali(kitap, uye.id)
        raftakiler = [n for n in kitap.nushalar if n.durum == "rafta"]
        if not raftakiler:
            raise HTTPException(
                status_code=409, detail="Rafta nüsha yok, rezervasyon yapabilirsiniz"
            )
        # Sırası gelen üyelere ayrılan nüshaları başkası alamaz
        ayrilan = sum(
            1
            for rez in kitap.rezervasyonlar
            if rez.durum == "hazir" and rez.kullanici_id != uye.id
        )
        if len(raftakiler) <= ayrilan:
            raise HTTPException(
                status_code=409, detail="Raftaki nüsha sırası gelen üyeye ayrıldı"
            )
        return self._odunc_kaydet(raftakiler[0], uye)

    def _elinde_olmamali(self, kitap: Kitap, uye_id: int) -> None:
        """Üye elindeki kitabı yeniden alamaz, onun için sıraya da giremez."""
        if any(
            o.durum == "aktif" and o.kullanici_id == uye_id
            for nusha in kitap.nushalar
            for o in nusha.oduncler
        ):
            raise HTTPException(status_code=409, detail="Bu kitap zaten sizde")

    def _odunc_kaydet(self, nusha: Nusha, uye: Kullanici) -> Odunc:
        """Yazma kilidi alınmış olmalı: denetler, kaydeder, commit eder."""
        if nusha.durum != "rafta":
            raise HTTPException(status_code=409, detail="Nüsha rafta değil")
        if self.aktif_odunc_sayisi(uye.id) >= ODUNC_LIMITI:
            raise HTTPException(status_code=409, detail="Ödünç limiti dolu")

        simdi = datetime.now()
        odunc = Odunc(
            nusha_id=nusha.id,
            kullanici_id=uye.id,
            alis_tarihi=simdi.isoformat(),
            son_iade_tarihi=(simdi + ODUNC_SURESI).isoformat(),
        )
        nusha.durum = "oduncte"
        self.db.add(odunc)
        rezervasyon = self._aktif_rezervasyon(nusha.kitap_id, uye.id)
        if rezervasyon is not None:
            rezervasyon.durum = "tamamlandi"
        try:
            self.db.commit()
        except IntegrityError:
            # Son güvence: kısmi UNIQUE indeks ikinci aktif ödüncü reddetti
            self.db.rollback()
            raise HTTPException(
                status_code=409, detail="Nüsha zaten ödünçte"
            ) from None
        return odunc

    def iade_al(self, odunc_id: int) -> Odunc:
        self._yazma_kilidi()
        odunc = self._odunc_bul(odunc_id)
        if odunc.durum != "aktif":
            raise HTTPException(status_code=409, detail="Bu ödünç zaten iade edilmiş")
        odunc.durum = "iade_edildi"
        odunc.iade_tarihi = datetime.now().isoformat()
        odunc.nusha.durum = "rafta"
        self._sirayi_ilerlet(odunc.kitap_id)
        self.db.commit()
        return odunc

    def sure_uzat(self, odunc_id: int, uye_id: int) -> Odunc:
        self._yazma_kilidi()
        odunc = self._odunc_bul(odunc_id)
        if odunc.kullanici_id != uye_id:
            raise HTTPException(status_code=403, detail="Bu ödünç size ait değil")
        if odunc.durum != "aktif":
            raise HTTPException(status_code=409, detail="Bu ödünç zaten iade edilmiş")
        if odunc.uzatildi:
            raise HTTPException(status_code=409, detail="Süre yalnız bir kez uzatılır")
        if odunc.son_iade_tarihi < datetime.now().isoformat():
            raise HTTPException(status_code=409, detail="Gecikmiş ödünç uzatılamaz")
        if self._bekleyenler(odunc.kitap_id):
            raise HTTPException(status_code=409, detail="Bu kitabı bekleyen üye var")
        yeni_tarih = datetime.fromisoformat(odunc.son_iade_tarihi) + UZATMA_SURESI
        odunc.son_iade_tarihi = yeni_tarih.isoformat()
        odunc.uzatildi = True
        self.db.commit()
        return odunc

    # --- Rezervasyon ---

    def rezervasyon_ekle(self, kitap_id: int, uye_id: int) -> Rezervasyon:
        self._yazma_kilidi()
        kitap = self.db.get(Kitap, kitap_id)
        if kitap is None:
            raise HTTPException(status_code=404, detail="Kitap bulunamadı")
        self._elinde_olmamali(kitap, uye_id)
        # Önce bu denetlenir: sırası gelen üye "rafta var" değil doğru mesajı görür
        if self._aktif_rezervasyon(kitap_id, uye_id) is not None:
            raise HTTPException(status_code=409, detail="Zaten sıradasınız")
        if kitap.raftaki_sayisi > 0:
            raise HTTPException(
                status_code=409, detail="Rafta nüsha var, rezervasyona gerek yok"
            )
        rezervasyon = Rezervasyon(
            kitap_id=kitap_id,
            kullanici_id=uye_id,
            olusturma_zamani=datetime.now().isoformat(),
        )
        self.db.add(rezervasyon)
        self.db.commit()
        return rezervasyon

    def rezervasyon_iptal(self, rezervasyon_id: int, uye_id: int) -> None:
        self._yazma_kilidi()
        rezervasyon = self.db.get(Rezervasyon, rezervasyon_id)
        if rezervasyon is None:
            raise HTTPException(status_code=404, detail="Rezervasyon bulunamadı")
        if rezervasyon.kullanici_id != uye_id:
            raise HTTPException(status_code=403, detail="Bu rezervasyon size ait değil")
        if rezervasyon.durum not in AKTIF_REZERVASYON:
            raise HTTPException(status_code=409, detail="Rezervasyon artık aktif değil")
        sira_gecti = rezervasyon.durum == "hazir"
        rezervasyon.durum = "iptal"
        if sira_gecti:
            self._sirayi_ilerlet(rezervasyon.kitap_id)
        self.db.commit()
