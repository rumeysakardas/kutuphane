from app.kunye import barkod_uret, denetim_rakami, yer_numarasi


def test_barkod_bicimi_ve_denetim_rakami():
    barkod = barkod_uret(1)
    assert (len(barkod), barkod[:5], barkod[5:13]) == (14, "30061", "00000001")
    # Luhn: denetim rakamı da katılınca toplam 10'un katıdır
    ters = [int(r) for r in reversed(barkod)]
    toplam = sum(ters[::2]) + sum(sum(divmod(2 * r, 10)) for r in ters[1::2])
    assert toplam % 10 == 0
    # Yanlış yazılan tek rakam yakalanır
    assert denetim_rakami("3006100000002") != int(barkod[-1])


def test_yer_numarasi():
    assert yer_numarasi("Roman", "Sabahattin Ali", 1943) == "894.3533 ALİ 1943"
    assert yer_numarasi("Bilinmeyen", "Platon", 2000) == "000 PLA 2000"
    assert yer_numarasi("Bilim", "Carl Sagan, Ann Druyan", 1980) == "500 SAG 1980"


def test_barkodlar_sirayla_verilir(istemci, kutuphaneci, kitap_ekle):
    veri = {"baslik": "A", "yazar": "B C", "isbn": "9780000009999", "yayinYili": 2020}
    veri |= {"kategori": "Roman", "nushaSayisi": 2}
    kitap = istemci.post("/kitaplar", json=veri, headers=kutuphaneci).json()
    assert [n["barkod"] for n in kitap["nushalar"]] == [barkod_uret(1), barkod_uret(2)]
    assert kitap["yerNumarasi"] == "894.3533 C 2020"
    diger = kitap_ekle("ELLE-1")  # elle yazılan barkod sırayı bozmaz
    yol = f"/kitaplar/{diger['id']}/nushalar"
    assert istemci.post(yol, json={}, headers=kutuphaneci).json()["barkod"] == (
        barkod_uret(3)
    )


def test_yeni_ya_da_bulunan_nusha_sirayi_ilerletir(
    istemci, uye, giris, kutuphaneci, kitap_ekle
):
    kitap = kitap_ekle("B1")
    nusha = f"/nushalar/{kitap['nushalar'][0]['id']}"
    istemci.patch(nusha, json={"durum": "kayip"}, headers=kutuphaneci)
    ikinci = giris("zeynep")
    for baslik in (uye, ikinci):
        istemci.post("/rezervasyonlar", json={"kitapId": kitap["id"]}, headers=baslik)

    def durum(baslik):
        return istemci.get("/rezervasyonlar/benim", headers=baslik).json()[0]["durum"]

    istemci.patch(nusha, json={"durum": "rafta"}, headers=kutuphaneci)
    assert (durum(uye), durum(ikinci)) == ("hazir", "bekliyor")
    istemci.post(f"/kitaplar/{kitap['id']}/nushalar", json={}, headers=kutuphaneci)
    assert durum(ikinci) == "hazir"


def test_rafta_suzgeci(istemci, kitap_ekle):
    kitap_ekle("B1", baslik="Rafta")
    kitap_ekle(baslik="Nüshasız")
    [kitap] = istemci.get("/kitaplar?rafta=true").json()
    assert kitap["baslik"] == "Rafta"
    assert istemci.get("/kitaplar/sayi?rafta=true").json()["toplam"] == 1
