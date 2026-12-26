KITAP = {
    "baslik": "Temiz Kod",
    "yazar": "Robert C. Martin",
    "isbn": "9780132350884",
    "yayinYili": 2008,
    "kategori": "Yazılım",
}


def test_ziyaretci_katalogu_ve_nushalari_gorur(istemci, kitap_ekle):
    kitap = kitap_ekle("B1", "B2")
    assert istemci.get("/kitaplar").json()[0]["raftakiSayisi"] == 2
    assert [n["barkod"] for n in kitap["nushalar"]] == ["B1", "B2"]


def test_olmayan_kitap_404(istemci):
    assert istemci.get("/kitaplar/99").status_code == 404


def test_tokensiz_kitap_ekleme_401(istemci):
    assert istemci.post("/kitaplar", json=KITAP).status_code == 401


def test_uye_katalogu_yonetemez_403(istemci, uye, kitap_ekle):
    kitap = kitap_ekle("B1")
    yol, nusha = f"/kitaplar/{kitap['id']}", f"/nushalar/{kitap['nushalar'][0]['id']}"
    cevaplar = [
        istemci.post("/kitaplar", json=KITAP, headers=uye),
        istemci.put(yol, json=KITAP, headers=uye),
        istemci.delete(yol, headers=uye),
        istemci.post(f"{yol}/nushalar", json={"barkod": "X"}, headers=uye),
        istemci.get("/nushalar?barkod=B1", headers=uye),
        istemci.patch(nusha, json={"durum": "kayip"}, headers=uye),
        istemci.delete(nusha, headers=uye),
    ]
    assert [c.status_code for c in cevaplar] == [403] * 7


def test_ayni_isbn_ve_ayni_barkod_409(istemci, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    istemci.post("/kitaplar", json=KITAP, headers=kutuphaneci)
    assert istemci.post("/kitaplar", json=KITAP, headers=kutuphaneci).status_code == 409
    yol = f"/kitaplar/{kitap['id']}"
    assert istemci.put(yol, json=KITAP, headers=kutuphaneci).status_code == 409
    cevap = istemci.post(f"{yol}/nushalar", json={"barkod": "B1"}, headers=kutuphaneci)
    assert cevap.status_code == 409


def test_gecersiz_isbn_422(istemci, kutuphaneci):
    veri = {**KITAP, "isbn": "123"}
    assert istemci.post("/kitaplar", json=veri, headers=kutuphaneci).status_code == 422


def test_kitap_guncelle_ve_sil(istemci, kutuphaneci, kitap_ekle):
    yol = f"/kitaplar/{kitap_ekle('B1')['id']}"
    cevap = istemci.put(yol, json=KITAP, headers=kutuphaneci)
    assert (cevap.status_code, cevap.json()["baslik"]) == (200, "Temiz Kod")
    assert istemci.delete(yol, headers=kutuphaneci).status_code == 204
    assert istemci.get(yol).status_code == 404


def test_nusha_kayip_isaretlenir_ve_silinir(istemci, kutuphaneci, kitap_ekle):
    kitap = kitap_ekle("B1")
    yol = f"/nushalar/{kitap['nushalar'][0]['id']}"
    cevap = istemci.patch(yol, json={"durum": "kayip"}, headers=kutuphaneci)
    assert cevap.json()["durum"] == "kayip"
    assert istemci.get(f"/kitaplar/{kitap['id']}").json()["raftakiSayisi"] == 0
    elle = istemci.patch(yol, json={"durum": "oduncte"}, headers=kutuphaneci)
    assert elle.status_code == 422
    assert istemci.delete(yol, headers=kutuphaneci).status_code == 204


def test_kategori_suzgeci_ve_sayfalama(istemci, kitap_ekle):
    for _ in range(12):
        kitap_ekle(kategori="Bilgisayar & Yazılım")
    kitap_ekle(kategori="Roman")

    def sayi(**sorgu):
        return len(istemci.get("/kitaplar", params=sorgu).json())

    assert sayi(kategori="Roman") == 1
    assert sayi(kategori="Bilgisayar & Yazılım", sayfa=1, boyut=10) == 10
    assert sayi(kategori="Bilgisayar & Yazılım", sayfa=2, boyut=10) == 2
    assert istemci.get("/kitaplar?sayfa=0").status_code == 422
    assert istemci.get("/kitaplar/kategoriler").json() == [
        "Bilgisayar & Yazılım",
        "Roman",
    ]


def test_metin_aramasi(istemci, kitap_ekle):
    kitap_ekle(baslik="Python ile Programlama")
    kitap_ekle(baslik="Veri Tabanı")
    bulunan = istemci.get("/kitaplar", params={"q": "python"}).json()
    assert [k["baslik"] for k in bulunan] == ["Python ile Programlama"]
    assert istemci.get("/kitaplar", params={"q": "%"}).json() == []


def test_arama_turkce_buyuk_kucuk_harfi_esler(istemci, kitap_ekle):
    kitap_ekle(baslik="İnce Şiirler IŞIK")
    for q in ("ince", "İNCE", "ŞİİR", "şiir", "ışık", "Işık"):
        assert len(istemci.get("/kitaplar", params={"q": q}).json()) == 1, q


def test_kitap_sayisi_ayni_suzgeci_kullanir(istemci, kitap_ekle):
    for _ in range(3):
        kitap_ekle(kategori="Roman", baslik="Deniz")
    kitap_ekle(kategori="Tarih")

    def toplam(**sorgu):
        return istemci.get("/kitaplar/sayi", params=sorgu).json()["toplam"]

    assert (toplam(), toplam(kategori="Roman"), toplam(q="deniz")) == (4, 3, 3)
    assert toplam(q="yok") == 0


def test_arama_uzunlugu_sinirlidir(istemci):
    assert istemci.get("/kitaplar", params={"q": "a" * 101}).status_code == 422
