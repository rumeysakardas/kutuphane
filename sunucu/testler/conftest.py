"""Ortak test araçları. Her test boş, bellek içi bir veritabanıyla başlar."""
import os

os.environ["SECRET_KEY"] = "yalnizca-testler-icin-uzun-bir-anahtar"
os.environ["VERITABANI_URL"] = "sqlite://"

import bcrypt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.guvenlik_katmani import sayaclari_sifirla
from app.main import app
from app.orm_modeller import Kullanici
from app.veritabani import Base, get_db

SIFRE = "deneme-sifre"
# En düşük bcrypt maliyeti: testler hızlı kalsın
SIFRE_OZETI = bcrypt.hashpw(SIFRE.encode(), bcrypt.gensalt(rounds=4)).decode()


@pytest.fixture
def motor():
    motor = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(motor)
    yield motor
    motor.dispose()


@pytest.fixture
def db(motor):
    """Testin veritabanına doğrudan bakabilmesi için."""
    with Session(motor) as oturum:
        yield oturum


@pytest.fixture
def istemci(motor):
    def test_db():  # gerçek get_db gibi: her istek için yeni oturum
        with Session(motor) as oturum:
            yield oturum

    app.dependency_overrides[get_db] = test_db
    sayaclari_sifirla()
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def giris(db, istemci):
    """giris("ayse") -> o kullanıcının Authorization başlığı."""

    def _giris(ad: str, rol: str = "uye") -> dict[str, str]:
        db.add(Kullanici(kullanici_adi=ad, sifre_ozeti=SIFRE_OZETI, rol=rol))
        db.commit()
        cevap = istemci.post("/auth/token", data={"username": ad, "password": SIFRE})
        return {"Authorization": f"Bearer {cevap.json()['access_token']}"}

    return _giris


@pytest.fixture
def uye(giris):
    return giris("ayse")


@pytest.fixture
def kutuphaneci(giris):
    return giris("kutuphaneci", rol="kutuphaneci")


@pytest.fixture
def kitap_ekle(istemci, kutuphaneci):
    """Verilen barkodlarla bir kitap oluşturur, ayrıntısını döner."""
    sayac = 0

    def _ekle(*barkodlar: str, kategori: str = "Bilgisayar", baslik: str = "Kitap"):
        nonlocal sayac
        sayac += 1
        veri = {
            "baslik": baslik,
            "yazar": "Yazar",
            "isbn": f"978{sayac:010d}",
            "yayinYili": 2020,
            "kategori": kategori,
        }
        cevap = istemci.post("/kitaplar", json=veri, headers=kutuphaneci)
        assert cevap.status_code == 201
        yol = f"/kitaplar/{cevap.json()['id']}"
        for barkod in barkodlar:
            sonuc = istemci.post(
                f"{yol}/nushalar", json={"barkod": barkod}, headers=kutuphaneci
            )
            assert sonuc.status_code == 201
        return istemci.get(yol).json()

    return _ekle


@pytest.fixture
def odunc_ver(istemci, kutuphaneci):
    """Kütüphaneci olarak ödünç verir, ham cevabı döner."""

    def _ver(nusha_id: int, uye_basligi: dict[str, str]):
        uye_id = istemci.get("/auth/ben", headers=uye_basligi).json()["id"]
        veri = {"nushaId": nusha_id, "kullaniciId": uye_id}
        return istemci.post("/oduncler", json=veri, headers=kutuphaneci)

    return _ver
