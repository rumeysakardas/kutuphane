def al(istemci, kitap, baslik):
    return istemci.post(
        "/oduncler/benim", json={"kitapId": kitap["id"]}, headers=baslik
    )


def test_uye_raftaki_kitabi_hemen_alir(istemci, uye, kitap_ekle):
    kitap = kitap_ekle("B1", "B2")
    cevap = al(istemci, kitap, uye)
    assert cevap.status_code == 201
    odunc = cevap.json()
    assert (odunc["barkod"], odunc["durum"]) == ("B1", "aktif")
    [kayit] = istemci.get("/oduncler/benim", headers=uye).json()
    assert kayit["id"] == odunc["id"]
    assert istemci.get(f"/kitaplar/{kitap['id']}").json()["raftakiSayisi"] == 1


def test_yalniz_uye_ve_yalniz_kendi_adina_alir(istemci, uye, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    assert al(istemci, kitap, {}).status_code == 401
    assert al(istemci, kitap, kutuphaneci).status_code == 403
    # Başkasının adını gövdeye yazmak işe yaramaz: kimlik token'dan alınır
    veri = {"kitapId": kitap["id"], "kullaniciId": 999}
    cevap = istemci.post("/oduncler/benim", json=veri, headers=uye)
    ben = istemci.get("/auth/ben", headers=uye).json()
    assert cevap.json()["kullaniciId"] == ben["id"]


def test_ayni_kitabin_ikinci_nushasi_alinamaz(istemci, uye, kitap_ekle):
    kitap = kitap_ekle("B1", "B2")
    al(istemci, kitap, uye)
    cevap = al(istemci, kitap, uye)
    assert (cevap.status_code, cevap.json()["detail"]) == (409, "Bu kitap zaten sizde")


def test_rafta_yoksa_409_kitap_yoksa_404(istemci, giris, uye, kitap_ekle):
    kitap = kitap_ekle("B1")
    al(istemci, kitap, giris("mehmet"))
    assert al(istemci, kitap, uye).status_code == 409
    assert al(istemci, {"id": 999}, uye).status_code == 404


def test_dorduncu_kitap_409(istemci, uye, kitap_ekle):
    kodlar = [al(istemci, kitap_ekle(f"B{i}"), uye).status_code for i in range(4)]
    assert kodlar == [201, 201, 201, 409]


def test_ayrilan_nusha_yalniz_sirasi_gelene(istemci, giris, uye, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    odunc = al(istemci, kitap, giris("okur")).json()
    istemci.post("/rezervasyonlar", json={"kitapId": kitap["id"]}, headers=uye)
    istemci.post(f"/oduncler/{odunc['id']}/iade", headers=kutuphaneci)
    assert al(istemci, kitap, giris("mehmet")).status_code == 409
    assert al(istemci, kitap, uye).status_code == 201
    [rezervasyon] = istemci.get("/rezervasyonlar/benim", headers=uye).json()
    assert rezervasyon["durum"] == "tamamlandi"
