def iste(istemci, kitap, baslik):
    return istemci.post("/talepler", json={"kitapId": kitap["id"]}, headers=baslik)


def durumlar(istemci, baslik) -> list[str]:
    return [t["durum"] for t in istemci.get("/talepler/benim", headers=baslik).json()]


def test_onaylanan_talep_odunc_olur(istemci, uye, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1", baslik="Huzur")
    talep = iste(istemci, kitap, uye)
    assert talep.status_code == 201
    [bekleyen] = istemci.get("/talepler", headers=kutuphaneci).json()
    assert (bekleyen["kitapBaslik"], bekleyen["kullaniciAdi"]) == ("Huzur", "ayse")

    yol = f"/talepler/{talep.json()['id']}/onayla"
    cevap = istemci.post(yol, headers=kutuphaneci)
    assert (cevap.status_code, cevap.json()["barkod"]) == (201, "B1")
    [odunc] = istemci.get("/oduncler/benim", headers=uye).json()
    assert odunc["durum"] == "aktif"
    assert durumlar(istemci, uye) == ["onaylandi"]
    assert istemci.get("/talepler", headers=kutuphaneci).json() == []
    assert istemci.post(yol, headers=kutuphaneci).status_code == 409


def test_talep_yetkileri(istemci, giris, uye, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    assert iste(istemci, kitap, {}).status_code == 401
    assert iste(istemci, kitap, kutuphaneci).status_code == 403
    yol = f"/talepler/{iste(istemci, kitap, uye).json()['id']}"
    # Üye kendi talebini onaylayamaz, herkesin taleplerini göremez
    assert istemci.post(f"{yol}/onayla", headers=uye).status_code == 403
    assert istemci.post(f"{yol}/reddet", headers=uye).status_code == 403
    assert istemci.get("/talepler", headers=uye).status_code == 403
    assert istemci.delete(yol, headers=giris("mehmet")).status_code == 403
    assert istemci.delete(yol, headers=uye).status_code == 204
    assert durumlar(istemci, uye) == ["iptal"]


def test_ayni_kitap_iki_kez_istenemez_reddedilince_istenir(
    istemci, uye, kutuphaneci, kitap_ekle
):
    kitap = kitap_ekle("B1")
    talep = iste(istemci, kitap, uye).json()
    assert iste(istemci, kitap, uye).status_code == 409
    cevap = istemci.post(f"/talepler/{talep['id']}/reddet", headers=kutuphaneci)
    assert cevap.json()["durum"] == "reddedildi"
    assert iste(istemci, kitap, uye).status_code == 201


def test_rafta_yoksa_limit_doluysa_ya_da_kitap_yoksa(
    istemci, giris, uye, kitap_ekle, odunc_ver
):
    assert iste(istemci, {"id": 999}, uye).status_code == 404
    assert iste(istemci, kitap_ekle(), uye).status_code == 409
    dolu = kitap_ekle("B1", "B2", "B3")
    for nusha in dolu["nushalar"]:
        odunc_ver(nusha["id"], uye)
    cevap = iste(istemci, kitap_ekle("C1"), uye)
    assert (cevap.status_code, cevap.json()["detail"]) == (409, "Ödünç limiti dolu")


def test_son_nusha_gidince_onay_409(
    istemci, giris, uye, kutuphaneci, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1")
    talep = iste(istemci, kitap, uye).json()
    odunc_ver(kitap["nushalar"][0]["id"], giris("mehmet"))
    cevap = istemci.post(f"/talepler/{talep['id']}/onayla", headers=kutuphaneci)
    assert cevap.status_code == 409
    assert durumlar(istemci, uye) == ["bekliyor"]


def test_barkodla_verilince_talep_kapanir(istemci, uye, kitap_ekle, odunc_ver):
    kitap = kitap_ekle("B1")
    iste(istemci, kitap, uye)
    assert odunc_ver(kitap["nushalar"][0]["id"], uye).status_code == 201
    assert durumlar(istemci, uye) == ["onaylandi"]


def test_ayrilan_nusha_yalniz_sirasi_gelene(
    istemci, giris, uye, kutuphaneci, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1")
    odunc = odunc_ver(kitap["nushalar"][0]["id"], giris("okur")).json()
    istemci.post("/rezervasyonlar", json={"kitapId": kitap["id"]}, headers=uye)
    istemci.post(f"/oduncler/{odunc['id']}/iade", headers=kutuphaneci)
    assert iste(istemci, kitap, giris("mehmet")).status_code == 409
    assert iste(istemci, kitap, uye).status_code == 201


def test_talebi_olan_kitap_silinebilir(istemci, uye, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    iste(istemci, kitap, uye)
    cevap = istemci.delete(f"/kitaplar/{kitap['id']}", headers=kutuphaneci)
    assert cevap.status_code == 204
    assert durumlar(istemci, uye) == []
