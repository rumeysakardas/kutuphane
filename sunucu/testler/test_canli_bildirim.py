import pytest
from fastapi import WebSocketDisconnect


@pytest.fixture
def istemci(istemci):
    with istemci:  # WebSocket ile istekler aynı olay döngüsünü paylaşır
        yield istemci


def token(baslik: dict[str, str]) -> str:
    return baslik["Authorization"].removeprefix("Bearer ")


def test_iade_edilince_yalniz_siradaki_uyeye_bildirilir(
    istemci, giris, kutuphaneci, kitap_ekle, odunc_ver
):
    kitap = kitap_ekle("B1", baslik="Huzur")
    odunc = odunc_ver(kitap["nushalar"][0]["id"], giris("okur")).json()
    ilk, ikinci = giris("ayse"), giris("mehmet")
    for baslik in (ilk, ikinci):
        istemci.post("/rezervasyonlar", json={"kitapId": kitap["id"]}, headers=baslik)

    with istemci.websocket_connect("/ws") as a, istemci.websocket_connect("/ws") as b:
        for ws, baslik in ((a, ilk), (b, ikinci)):
            ws.send_text(token(baslik))
            assert ws.receive_json() == {"tur": "baglandi"}
        istemci.post(f"/oduncler/{odunc['id']}/iade", headers=kutuphaneci)
        beklenen = {
            "tur": "rezervasyon_hazir",
            "kitapId": kitap["id"],
            "kitapBaslik": "Huzur",
        }
        assert a.receive_json() == beklenen
        # İlk üye vazgeçince sıra ikinciye geçer; aldığı ilk bildirim budur
        [rez] = istemci.get("/rezervasyonlar/benim", headers=ilk).json()
        istemci.delete(f"/rezervasyonlar/{rez['id']}", headers=ilk)
        assert b.receive_json() == beklenen


def test_gecersiz_token_1008_ile_kapanir(istemci):
    with istemci.websocket_connect("/ws") as ws:
        ws.send_text("bozuk")
        with pytest.raises(WebSocketDisconnect) as hata:
            ws.receive_json()
        assert hata.value.code == 1008
