from datetime import datetime, timedelta, timezone

import jwt

from app.ayarlar import ayarlar


def test_kayit_sifreyi_dondurmez_ve_rol_secilemez(istemci):
    cevap = istemci.post(
        "/auth/kayit",
        json={"kullaniciAdi": "ali", "sifre": "uzun-sifre", "rol": "kutuphaneci"},
    )
    assert cevap.status_code == 201
    assert cevap.json() == {"id": 1, "kullaniciAdi": "ali", "rol": "uye"}


def test_ayni_kullanici_adi_409(istemci, uye):
    veri = {"kullaniciAdi": "ayse", "sifre": "uzun-sifre"}
    assert istemci.post("/auth/kayit", json=veri).status_code == 409


def test_kisa_ve_72_bayttan_uzun_sifre_422(istemci):
    for sifre in ("kisa", "ş" * 40):
        veri = {"kullaniciAdi": "ali", "sifre": sifre}
        assert istemci.post("/auth/kayit", json=veri).status_code == 422


def test_kayit_sonrasi_giris_ve_ben(istemci):
    istemci.post("/auth/kayit", json={"kullaniciAdi": "ali", "sifre": " bosluklu "})
    giris = istemci.post(
        "/auth/token", data={"username": "ali", "password": " bosluklu "}
    )
    assert giris.status_code == 200
    baslik = {"Authorization": f"Bearer {giris.json()['access_token']}"}
    assert istemci.get("/auth/ben", headers=baslik).json()["kullaniciAdi"] == "ali"


def test_yanlis_sifre_401(istemci, uye):
    for sifre in ("yanlis-sifre", "ş" * 40):
        cevap = istemci.post("/auth/token", data={"username": "ayse", "password": sifre})
        assert cevap.status_code == 401


def test_tokensiz_bozuk_ve_suresi_dolmus_token_401(istemci, uye):
    eski = jwt.encode(
        {"sub": "1", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
        ayarlar.secret_key,
        algorithm="HS256",
    )
    assert istemci.get("/auth/ben").status_code == 401
    for token in ("bozuk", eski):
        baslik = {"Authorization": f"Bearer {token}"}
        assert istemci.get("/auth/ben", headers=baslik).status_code == 401
