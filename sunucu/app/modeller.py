"""API girdi ve çıktı modelleri (Pydantic). JSON alanları camelCase'dir."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel


class TabanModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        str_strip_whitespace=True,
    )


class KayitGirdi(TabanModel):
    # str_strip_whitespace şifreyi kırpmasın diye burada kapatılır
    model_config = ConfigDict(str_strip_whitespace=False)

    kullanici_adi: str = Field(min_length=3, max_length=30, pattern=r"^[\w.-]+$")
    sifre: str = Field(min_length=8, max_length=72)

    @field_validator("sifre")
    @classmethod
    def bcrypt_siniri(cls, deger: str) -> str:
        # bcrypt en çok 72 BAYT kabul eder; ş, ğ gibi harfler 2 bayttır
        if len(deger.encode("utf-8")) > 72:
            raise ValueError("Şifre en çok 72 bayt olabilir")
        return deger


class KullaniciCikti(TabanModel):
    id: int
    kullanici_adi: str
    rol: str


class TokenCikti(BaseModel):
    """OAuth2 standardı gereği alan adları snake_case kalır."""

    access_token: str
    token_type: str = "bearer"


class KitapGirdi(TabanModel):
    baslik: str = Field(min_length=1, max_length=200)
    yazar: str = Field(min_length=1, max_length=120)
    isbn: str = Field(pattern=r"^\d{13}$")
    yayin_yili: int = Field(ge=1000, le=2100)
    kategori: str = Field(min_length=1, max_length=60)


class KapakGirdi(TabanModel):
    kapak_no: int = Field(ge=1)  # Open Library'nin kapak numarası


class KitapEkleGirdi(KitapGirdi):
    nusha_sayisi: int = Field(default=0, ge=0, le=20)
    kapak_no: int | None = Field(default=None, ge=1)


class KitapCikti(KitapGirdi):
    id: int
    raftaki_sayisi: int
    yer_numarasi: str
    kapak_no: int | None


class WebKitap(TabanModel):
    """Open Library'den gelen öneri; kütüphaneci denetleyip kaydeder."""

    baslik: str
    yazar: str
    isbn: str | None
    yayin_yili: int | None
    kapak_no: int | None


class Sinif(TabanModel):
    kategori: str
    dewey: str


class KitapSayisi(TabanModel):
    toplam: int


class NushaGirdi(TabanModel):
    """Barkod boş bırakılırsa sıradaki numara verilir."""

    barkod: str | None = Field(default=None, min_length=1, max_length=40)


class NushaGuncelle(TabanModel):
    """'oduncte' bilerek yok: o duruma yalnız ödünç verilerek geçilir."""

    durum: Literal["rafta", "kayip"]


class NushaCikti(TabanModel):
    id: int
    barkod: str
    kitap_id: int
    durum: str


class KitapDetayCikti(KitapCikti):
    nushalar: list[NushaCikti]


class OduncGirdi(TabanModel):
    nusha_id: int
    kullanici_id: int


class OduncAlGirdi(TabanModel):
    kitap_id: int


class OduncCikti(OduncGirdi):
    id: int
    kitap_id: int
    kitap_baslik: str
    kapak_no: int | None
    barkod: str
    kullanici_adi: str
    alis_tarihi: str
    son_iade_tarihi: str
    iade_tarihi: str | None
    durum: str
    uzatildi: bool


class RezervasyonGirdi(TabanModel):
    kitap_id: int


class RezervasyonCikti(RezervasyonGirdi):
    id: int
    kitap_baslik: str
    olusturma_zamani: str
    durum: str
