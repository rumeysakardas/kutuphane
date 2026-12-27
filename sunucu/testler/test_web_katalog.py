"""Ağa çıkılmaz: Open Library'nin cevabı sahte bir _indir ile verilir."""
import json
from urllib.error import URLError

import pytest

from app import web_katalog

JPEG = b"\xff\xd8\xff" + b"0" * 20
ARAMA_CEVABI = {
    "docs": [
        {"title": "Reklam"},  # yazarı yok, elenir
        {
            "title": "Simyacı",
            "author_name": ["Paulo Coelho"],
            "first_publish_year": 1988,
            "cover_i": 42,
            "isbn": ["0061122416", "9789750726439"],
        },
    ]
}


@pytest.fixture
def indir(monkeypatch):
    """indir(veri): bundan sonraki isteklere bu cevap döner; adresleri kaydeder."""
    adresler: list[str] = []

    def _ayarla(cevap):
        def _sahte(adres, sinir=0):
            adresler.append(adres)
            if isinstance(cevap, Exception):
                raise cevap
            return cevap if isinstance(cevap, bytes) else json.dumps(cevap).encode()

        monkeypatch.setattr(web_katalog, "_indir", _sahte)
        return adresler

    return _ayarla


@pytest.fixture
def kapakli(istemci, kutuphaneci, indir):
    indir(JPEG)
    veri = {"baslik": "A", "yazar": "B", "isbn": "9780000009999", "yayinYili": 2020}
    veri |= {"kategori": "Roman", "kapakNo": 42}
    return istemci.post("/kitaplar", json=veri, headers=kutuphaneci).json()


def test_isbn10_cevrilir():
    assert web_katalog.isbn13("0-13-235088-2") == "9780132350884"
    assert web_katalog.isbn13("Simyacı") is None


def test_arama_sonucu(istemci, kutuphaneci, indir):
    indir(ARAMA_CEVABI)
    [kitap] = istemci.get("/web-katalog?q=simyacı", headers=kutuphaneci).json()
    assert kitap == {
        "baslik": "Simyacı",
        "yazar": "Paulo Coelho",
        "isbn": "9789750726439",  # Türkiye baskısı öne alınır
        "yayinYili": 1988,
        "kapakNo": 42,
    }


def test_arama_yalniz_kutuphaneciye(istemci, uye, indir):
    adresler = indir(ARAMA_CEVABI)
    assert istemci.get("/web-katalog?q=simyacı").status_code == 401
    assert istemci.get("/web-katalog?q=simyacı", headers=uye).status_code == 403
    assert adresler == []


def test_servise_ulasilamazsa_502(istemci, kutuphaneci, indir):
    indir(URLError("bağlantı yok"))
    cevap = istemci.get("/web-katalog?q=simyacı", headers=kutuphaneci)
    assert cevap.status_code == 502


def test_kapak_saklanir_ve_kitapla_silinir(istemci, kutuphaneci, kapakli):
    yol = f"/kitaplar/{kapakli['id']}"
    assert kapakli["kapakNo"] == 42
    kapak = istemci.get(f"{yol}/kapak")
    assert (kapak.content, kapak.headers["content-type"]) == (JPEG, "image/jpeg")
    assert istemci.delete(yol, headers=kutuphaneci).status_code == 204
    assert istemci.get(f"{yol}/kapak").status_code == 404


def test_kapak_degistir_ve_kaldir(istemci, uye, kutuphaneci, kapakli):
    yol = f"/kitaplar/{kapakli['id']}"
    assert istemci.put(f"{yol}/kapak", json={"kapakNo": 7}, headers=uye).status_code == 403
    cevap = istemci.put(f"{yol}/kapak", json={"kapakNo": 7}, headers=kutuphaneci)
    assert cevap.json()["kapakNo"] == 7
    assert istemci.delete(f"{yol}/kapak", headers=kutuphaneci).status_code == 204
    assert istemci.get(yol).json()["kapakNo"] is None


def test_gorsel_olmayan_kapak_kaydi_durdurmaz(istemci, kutuphaneci, indir):
    indir(b"<html>")
    veri = {"baslik": "A", "yazar": "B", "isbn": "9780000009999", "yayinYili": 2020}
    veri |= {"kategori": "Roman", "kapakNo": 42}
    cevap = istemci.post("/kitaplar", json=veri, headers=kutuphaneci)
    assert (cevap.status_code, cevap.json()["kapakNo"]) == (201, None)
