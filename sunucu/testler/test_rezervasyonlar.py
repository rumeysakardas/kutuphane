import pytest


@pytest.fixture
def oduncteki(giris, kitap_ekle, odunc_ver):
    """Tek nüshası 'okur' adlı üyede olan kitap: (kitap_id, odunc_id)."""
    kitap = kitap_ekle("B1")
    odunc = odunc_ver(kitap["nushalar"][0]["id"], giris("okur")).json()
    return kitap["id"], odunc["id"]


def rezerve_et(istemci, kitap_id, baslik):
    return istemci.post("/rezervasyonlar", json={"kitapId": kitap_id}, headers=baslik)


def durumlar(istemci, baslik) -> list[str]:
    cevap = istemci.get("/rezervasyonlar/benim", headers=baslik)
    return [r["durum"] for r in cevap.json()]


def test_rezervasyon_ve_ikinci_deneme_409(istemci, uye, oduncteki):
    assert rezerve_et(istemci, oduncteki[0], uye).status_code == 201
    cevap = rezerve_et(istemci, oduncteki[0], uye)
    assert (cevap.status_code, cevap.json()["detail"]) == (409, "Zaten sıradasınız")


def test_elindeki_kitabi_rezerve_edemez_409(istemci, uye, kitap_ekle, odunc_ver):
    kitap = kitap_ekle("B1")
    assert odunc_ver(kitap["nushalar"][0]["id"], uye).status_code == 201
    cevap = rezerve_et(istemci, kitap["id"], uye)
    assert (cevap.status_code, cevap.json()["detail"]) == (409, "Bu kitap zaten sizde")
    assert durumlar(istemci, uye) == []


def test_rafta_nusha_varken_rezervasyon_409(istemci, uye, kitap_ekle):
    assert rezerve_et(istemci, kitap_ekle("B1")["id"], uye).status_code == 409


def test_tokensiz_401_kutuphaneci_403_olmayan_kitap_404(istemci, uye, kutuphaneci):
    assert rezerve_et(istemci, 1, {}).status_code == 401
    assert rezerve_et(istemci, 1, kutuphaneci).status_code == 403
    assert rezerve_et(istemci, 1, uye).status_code == 404


def test_baskasinin_rezervasyonunu_iptal_403(istemci, giris, uye, oduncteki):
    yol = f"/rezervasyonlar/{rezerve_et(istemci, oduncteki[0], uye).json()['id']}"
    assert istemci.delete(yol, headers=giris("baska")).status_code == 403
    assert istemci.delete(yol, headers=uye).status_code == 204
    assert durumlar(istemci, uye) == ["iptal"]
    assert istemci.delete(yol, headers=uye).status_code == 409
    assert rezerve_et(istemci, oduncteki[0], uye).status_code == 201


def test_iade_siradaki_ilk_uyeyi_hazir_yapar(
    istemci, giris, uye, kutuphaneci, oduncteki
):
    ikinci = giris("ikinci")
    ilk_id = rezerve_et(istemci, oduncteki[0], uye).json()["id"]
    rezerve_et(istemci, oduncteki[0], ikinci)
    istemci.post(f"/oduncler/{oduncteki[1]}/iade", headers=kutuphaneci)
    assert (durumlar(istemci, uye), durumlar(istemci, ikinci)) == (
        ["hazir"],
        ["bekliyor"],
    )
    istemci.delete(f"/rezervasyonlar/{ilk_id}", headers=uye)  # sıra ikinciye geçer
    assert durumlar(istemci, ikinci) == ["hazir"]


def test_odunc_alinca_rezervasyon_tamamlanir(
    istemci, uye, kutuphaneci, oduncteki, odunc_ver
):
    rezerve_et(istemci, oduncteki[0], uye)
    istemci.post(f"/oduncler/{oduncteki[1]}/iade", headers=kutuphaneci)
    nusha = istemci.get(f"/kitaplar/{oduncteki[0]}").json()["nushalar"][0]["id"]
    assert odunc_ver(nusha, uye).status_code == 201
    assert durumlar(istemci, uye) == ["tamamlandi"]
