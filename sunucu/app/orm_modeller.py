"""Veritabanı tabloları (SQLAlchemy). Tarihler ISO 8601 metni olarak saklanır:
alfabetik karşılaştırma zaman sırasıyla aynı sonucu verir."""
from sqlalchemy import ForeignKey, Index, select
from sqlalchemy.orm import Mapped, column_property, mapped_column, relationship

from app.kunye import yer_numarasi
from app.veritabani import Base


class Kullanici(Base):
    __tablename__ = "kullanicilar"

    id: Mapped[int] = mapped_column(primary_key=True)
    kullanici_adi: Mapped[str] = mapped_column(unique=True)
    sifre_ozeti: Mapped[str]
    rol: Mapped[str] = mapped_column(default="uye")  # uye / kutuphaneci

    oduncler: Mapped[list["Odunc"]] = relationship(back_populates="kullanici")
    rezervasyonlar: Mapped[list["Rezervasyon"]] = relationship(
        back_populates="kullanici"
    )


class KitapKapagi(Base):
    """Web'den indirilen kapak. Ayrı tabloda durur: katalog sorgusu görselleri taşımaz."""

    __tablename__ = "kitap_kapaklari"

    kitap_id: Mapped[int] = mapped_column(
        ForeignKey("kitaplar.id", ondelete="CASCADE"), primary_key=True
    )
    kapak_no: Mapped[int]
    jpeg: Mapped[bytes]


class Kitap(Base):
    __tablename__ = "kitaplar"

    id: Mapped[int] = mapped_column(primary_key=True)
    baslik: Mapped[str]
    yazar: Mapped[str]
    isbn: Mapped[str] = mapped_column(unique=True)
    yayin_yili: Mapped[int]
    kategori: Mapped[str] = mapped_column(index=True)

    nushalar: Mapped[list["Nusha"]] = relationship(
        back_populates="kitap", cascade="all, delete-orphan"
    )
    rezervasyonlar: Mapped[list["Rezervasyon"]] = relationship(
        back_populates="kitap", cascade="all, delete-orphan"
    )

    @property
    def raftaki_sayisi(self) -> int:
        return sum(1 for n in self.nushalar if n.durum == "rafta")

    @property
    def yer_numarasi(self) -> str:
        return yer_numarasi(self.kategori, self.yazar, self.yayin_yili)

    # Kitapla aynı sorguda gelir; kapağı olmayan kitapta None
    kapak_no: Mapped[int | None] = column_property(
        select(KitapKapagi.kapak_no)
        .where(KitapKapagi.kitap_id == id)
        .correlate_except(KitapKapagi)
        .scalar_subquery()
    )


class Nusha(Base):
    __tablename__ = "nushalar"

    id: Mapped[int] = mapped_column(primary_key=True)
    kitap_id: Mapped[int] = mapped_column(ForeignKey("kitaplar.id"))
    barkod: Mapped[str] = mapped_column(unique=True)
    durum: Mapped[str] = mapped_column(default="rafta")  # rafta / oduncte / kayip

    kitap: Mapped["Kitap"] = relationship(back_populates="nushalar")
    oduncler: Mapped[list["Odunc"]] = relationship(
        back_populates="nusha", cascade="all, delete-orphan"
    )


class Odunc(Base):
    __tablename__ = "oduncler"

    id: Mapped[int] = mapped_column(primary_key=True)
    nusha_id: Mapped[int] = mapped_column(ForeignKey("nushalar.id"))
    kullanici_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))
    alis_tarihi: Mapped[str]
    son_iade_tarihi: Mapped[str]
    iade_tarihi: Mapped[str | None]
    durum: Mapped[str] = mapped_column(default="aktif")  # aktif / iade_edildi
    uzatildi: Mapped[bool] = mapped_column(default=False)

    nusha: Mapped["Nusha"] = relationship(back_populates="oduncler")
    kullanici: Mapped["Kullanici"] = relationship(back_populates="oduncler")

    # Çıktı modelinin ilişkilerden okuduğu alanlar
    @property
    def barkod(self) -> str:
        return self.nusha.barkod

    @property
    def kitap_id(self) -> int:
        return self.nusha.kitap_id

    @property
    def kitap_baslik(self) -> str:
        return self.nusha.kitap.baslik

    @property
    def kapak_no(self) -> int | None:
        return self.nusha.kitap.kapak_no

    @property
    def kullanici_adi(self) -> str:
        return self.kullanici.kullanici_adi


# Kısmi UNIQUE indeks: iade edilmiş kayıtlar serbest, aynı nüshanın
# tek AKTİF ödüncü olabilir.
Index(
    "ux_oduncler_aktif_nusha",
    Odunc.nusha_id,
    unique=True,
    sqlite_where=(Odunc.durum == "aktif"),
)


class Rezervasyon(Base):
    __tablename__ = "rezervasyonlar"

    id: Mapped[int] = mapped_column(primary_key=True)
    kitap_id: Mapped[int] = mapped_column(ForeignKey("kitaplar.id"))
    kullanici_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))
    olusturma_zamani: Mapped[str]
    # bekliyor / hazir / iptal / tamamlandi
    durum: Mapped[str] = mapped_column(default="bekliyor")

    kitap: Mapped["Kitap"] = relationship(back_populates="rezervasyonlar")
    kullanici: Mapped["Kullanici"] = relationship(back_populates="rezervasyonlar")

    @property
    def kitap_baslik(self) -> str:
        return self.kitap.baslik
