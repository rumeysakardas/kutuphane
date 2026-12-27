"""WebSocket ile canlı bildirim: rezervasyonu hazır olan üyenin açık sekmesine düşer."""
import asyncio

import jwt
from fastapi import BackgroundTasks, WebSocket, WebSocketDisconnect

from app.guvenlik import token_dogrula
from app.kutuphane_servisi import KutuphaneServisi

KIMLIK_SURESI = 10  # saniye


class BildirimYoneticisi:
    def __init__(self) -> None:
        # Bir üyenin birden çok sekmesi açık olabilir
        self._baglantilar: dict[int, set[WebSocket]] = {}

    async def dinle(self, ws: WebSocket) -> None:
        """Token adreste değil ilk mesajda gelir; adresler günlüklere yazılır."""
        await ws.accept()
        try:
            token = await asyncio.wait_for(ws.receive_text(), KIMLIK_SURESI)
            uye_id = token_dogrula(token)
        except WebSocketDisconnect:
            return
        except (jwt.InvalidTokenError, ValueError, KeyError, TimeoutError):
            await ws.close(code=1008)  # 1008: kural ihlali
            return
        self._baglantilar.setdefault(uye_id, set()).add(ws)
        try:
            await ws.send_json({"tur": "baglandi"})
            while True:
                await ws.receive_text()  # sekme kapanana kadar bekler
        except (WebSocketDisconnect, RuntimeError, KeyError):
            pass
        finally:
            self._cikar(uye_id, ws)

    def _cikar(self, uye_id: int, ws: WebSocket) -> None:
        sekmeler = self._baglantilar.get(uye_id, set())
        sekmeler.discard(ws)
        if not sekmeler:
            self._baglantilar.pop(uye_id, None)

    async def gonder(self, uye_id: int, mesaj: dict[str, str | int]) -> None:
        for ws in list(self._baglantilar.get(uye_id, ())):
            try:
                await ws.send_json(mesaj)
            except (WebSocketDisconnect, RuntimeError):
                self._cikar(uye_id, ws)  # sekme o anda kapanmış


yonetici = BildirimYoneticisi()


def hazir_bildir(servis: KutuphaneServisi, arka_plan: BackgroundTasks) -> None:
    """Sırası gelen varsa bildirimi, istek cevaplandıktan sonra gönderir."""
    rezervasyon = servis.hazir_olan
    if rezervasyon is None:
        return
    mesaj: dict[str, str | int] = {
        "tur": "rezervasyon_hazir",
        "kitapId": rezervasyon.kitap_id,
        "kitapBaslik": rezervasyon.kitap_baslik,
    }
    arka_plan.add_task(yonetici.gonder, rezervasyon.kullanici_id, mesaj)
