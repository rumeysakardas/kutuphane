from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.kutuphane_servisi import KutuphaneServisi
from app.modeller import OduncGirdi
from app.orm_modeller import Kitap, Kullanici, Nusha, Odunc
from app.veritabani import Base


def nusha_idleri(kitap) -> list[int]:
    return [n["id"] for n in kitap["nushalar"]]


def test_odunc_14_gunluk_verilir_ve_nusha_oduncte_olur(
    istemci, uye, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1")
    cevap = odunc_ver(nusha_idleri(kitap)[0], uye)
    assert cevap.status_code == 201
    odunc = cevap.json()
    alis = datetime.fromisoformat(odunc["alisTarihi"])
    son = datetime.fromisoformat(odunc["sonIadeTarihi"])
    assert son - alis == timedelta(days=14)
    detay = istemci.get(f"/kitaplar/{kitap['id']}").json()
    assert detay["nushalar"][0]["durum"] == "oduncte"


def test_ayni_nusha_iki_kez_409(giris, uye, kitap_ekle, odunc_ver):
    nusha = nusha_idleri(kitap_ekle("B1"))[0]
    odunc_ver(nusha, uye)
    cevap = odunc_ver(nusha, giris("baska"))
    assert (cevap.status_code, cevap.json()["detail"]) == (409, "Nüsha rafta değil")


def test_dorduncu_odunc_409(uye, kitap_ekle, odunc_ver):
    nushalar = nusha_idleri(kitap_ekle("B1", "B2", "B3", "B4"))
    kodlar = [odunc_ver(n, uye).status_code for n in nushalar]
    assert kodlar == [201, 201, 201, 409]


def test_olmayan_nusha_ve_uye_olmayan_kisi_404(uye, kutuphaneci, kitap_ekle, odunc_ver):
    nusha = nusha_idleri(kitap_ekle("B1"))[0]
    assert odunc_ver(999, uye).status_code == 404
    assert odunc_ver(nusha, kutuphaneci).status_code == 404


def test_iade_kaydi_saklar_nushayi_rafa_koyar(
    istemci, uye, kutuphaneci, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1")
    nusha = nusha_idleri(kitap)[0]
    yol = f"/oduncler/{odunc_ver(nusha, uye).json()['id']}/iade"
    iade = istemci.post(yol, headers=kutuphaneci)
    assert (iade.status_code, iade.json()["durum"]) == (200, "iade_edildi")
    assert iade.json()["iadeTarihi"] is not None
    assert istemci.get(f"/kitaplar/{kitap['id']}").json()["raftakiSayisi"] == 1
    assert len(istemci.get("/oduncler/benim", headers=uye).json()) == 1
    assert istemci.post(yol, headers=kutuphaneci).status_code == 409
    assert odunc_ver(nusha, uye).status_code == 201  # eski kayıt engellemez


def test_yetkisiz_odunc_islemleri(istemci, uye, kutuphaneci):
    veri = {"nushaId": 1, "kullaniciId": 1}
    assert istemci.post("/oduncler", json=veri).status_code == 401
    assert istemci.post("/oduncler", json=veri, headers=uye).status_code == 403
    assert istemci.get("/oduncler", headers=uye).status_code == 403
    assert istemci.post("/oduncler/1/iade", headers=uye).status_code == 403
    assert istemci.get("/oduncler/benim", headers=kutuphaneci).status_code == 403


def test_uye_yalniz_kendi_odunclerini_gorur(istemci, giris, uye, kitap_ekle, odunc_ver):
    odunc_ver(nusha_idleri(kitap_ekle("B1"))[0], uye)
    assert len(istemci.get("/oduncler/benim", headers=uye).json()) == 1
    assert istemci.get("/oduncler/benim", headers=giris("baska")).json() == []


def geciktir(db, odunc_id: int) -> None:
    db.get(Odunc, odunc_id).son_iade_tarihi = "2020-01-01T10:00:00"
    db.commit()


def test_gecikmis_ve_barkod_suzgeci(
    istemci, db, uye, kutuphaneci, kitap_ekle, odunc_ver
):
    n1, n2 = nusha_idleri(kitap_ekle("B1", "B2"))
    geciken = odunc_ver(n1, uye).json()["id"]
    odunc_ver(n2, uye)
    geciktir(db, geciken)

    def barkodlar(sorgu: str) -> list[str]:
        cevap = istemci.get(f"/oduncler?{sorgu}", headers=kutuphaneci)
        return [o["barkod"] for o in cevap.json()]

    assert barkodlar("gecikmis=true") == ["B1"]
    assert barkodlar("aktif=true") == ["B1", "B2"]
    assert barkodlar("aktif=true&barkod=B2") == ["B2"]
    istemci.post(f"/oduncler/{geciken}/iade", headers=kutuphaneci)
    assert barkodlar("gecikmis=true") == []


def test_oduncteki_kitap_ve_nusha_silinemez_409(
    istemci, uye, kutuphaneci, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1")
    nusha = nusha_idleri(kitap)[0]
    odunc_ver(nusha, uye)
    for yol in (f"/kitaplar/{kitap['id']}", f"/nushalar/{nusha}"):
        assert istemci.delete(yol, headers=kutuphaneci).status_code == 409
    cevap = istemci.patch(
        f"/nushalar/{nusha}", json={"durum": "rafta"}, headers=kutuphaneci
    )
    assert cevap.status_code == 409


def test_sure_bir_kez_7_gun_uzar(istemci, giris, uye, kitap_ekle, odunc_ver):
    odunc = odunc_ver(nusha_idleri(kitap_ekle("B1"))[0], uye).json()
    yol = f"/oduncler/{odunc['id']}/uzat"
    assert istemci.post(yol, headers=giris("baska")).status_code == 403
    cevap = istemci.post(yol, headers=uye)
    fark = datetime.fromisoformat(
        cevap.json()["sonIadeTarihi"]
    ) - datetime.fromisoformat(odunc["sonIadeTarihi"])
    assert fark == timedelta(days=7)
    assert istemci.post(yol, headers=uye).status_code == 409


def test_bekleyeni_olan_ya_da_gecikmis_odunc_uzatilamaz(
    istemci, db, giris, uye, kitap_ekle, odunc_ver
):
    k1, k2 = kitap_ekle("B1"), kitap_ekle("B2")
    o1 = odunc_ver(nusha_idleri(k1)[0], uye).json()["id"]
    o2 = odunc_ver(nusha_idleri(k2)[0], uye).json()["id"]
    istemci.post("/rezervasyonlar", json={"kitapId": k1["id"]}, headers=giris("baska"))
    geciktir(db, o2)
    mesajlar = [
        istemci.post(f"/oduncler/{o}/uzat", headers=uye).json()["detail"]
        for o in (o1, o2)
    ]
    assert mesajlar == ["Bu kitabı bekleyen üye var", "Gecikmiş ödünç uzatılamaz"]


def test_kismi_unique_indeks_ikinci_aktif_oduncu_reddeder(
    db, uye, kitap_ekle, odunc_ver
):
    """Uygulama denetimi atlansa bile veritabanı kuralı korur."""
    nusha = nusha_idleri(kitap_ekle("B1"))[0]
    odunc_ver(nusha, uye)
    db.add(Odunc(nusha_id=nusha, kullanici_id=1, alis_tarihi="x", son_iade_tarihi="x"))
    with pytest.raises(IntegrityError):
        db.commit()


def test_es_zamanli_istekler_limiti_asamaz(tmp_path):
    """Aynı üyeye aynı anda 8 farklı nüsha: tam 3'ü başarılı olmalı."""
    motor = create_engine(f"sqlite:///{tmp_path / 'yaris.db'}")
    Base.metadata.create_all(motor)
    with Session(motor) as db:
        db.add(Kullanici(id=1, kullanici_adi="ayse", sifre_ozeti="x", rol="uye"))
        nushalar = [Nusha(id=i, barkod=f"B{i}") for i in range(1, 9)]
        db.add(
            Kitap(
                baslik="K",
                yazar="Y",
                isbn="1",
                yayin_yili=2020,
                kategori="X",
                nushalar=nushalar,
            )
        )
        db.commit()

    def dene(nusha_id: int) -> int:
        with Session(motor) as db:
            try:
                veri = OduncGirdi(nusha_id=nusha_id, kullanici_id=1)
                KutuphaneServisi(db).odunc_ver(veri)
                return 201
            except HTTPException as hata:
                return hata.status_code

    with ThreadPoolExecutor(8) as havuz:
        kodlar = sorted(havuz.map(dene, range(1, 9)))
    motor.dispose()
    assert kodlar == [201] * 3 + [409] * 5
