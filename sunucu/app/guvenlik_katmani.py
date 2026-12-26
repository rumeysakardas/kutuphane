"""Giriş denemesi sınırı ve güvenlik başlıkları."""
import time
from collections.abc import Awaitable, Callable
from threading import Lock

from fastapi import HTTPException, Request, Response

from app.ayarlar import ayarlar

_kilit = Lock()  # rotalar ayrı iş parçacıklarında çalışır
_hatali_girisler: dict[str, list[float]] = {}  # IP -> hatalı deneme zamanları


def _istemci(request: Request) -> str:
    return request.client.host if request.client else "bilinmiyor"


def giris_sinirini_denetle(request: Request) -> None:
    """Son bir dakikada çok fazla hatalı giriş yapan IP 429 alır."""
    pencere = ayarlar.giris_penceresi_saniye
    simdi = time.monotonic()
    ip = _istemci(request)
    with _kilit:
        yakin = [z for z in _hatali_girisler.get(ip, []) if simdi - z < pencere]
        if yakin:
            _hatali_girisler[ip] = yakin
        else:
            _hatali_girisler.pop(ip, None)
        if len(yakin) < ayarlar.giris_siniri:
            return
        bekle = int(pencere - (simdi - yakin[0])) + 1
    raise HTTPException(
        status_code=429,
        detail=f"Çok fazla hatalı deneme. {bekle} saniye sonra yeniden deneyin.",
        headers={"Retry-After": str(bekle)},
    )


def hatali_giris_kaydet(request: Request) -> None:
    with _kilit:
        _hatali_girisler.setdefault(_istemci(request), []).append(time.monotonic())


def sayaclari_sifirla() -> None:
    """Testler birbirini etkilemesin diye."""
    with _kilit:
        _hatali_girisler.clear()


async def guvenlik_basliklari(
    request: Request, sonraki: Callable[[Request], Awaitable[Response]]
) -> Response:
    cevap = await sonraki(request)
    cevap.headers["X-Content-Type-Options"] = "nosniff"  # içerik türü tahmin edilmez
    cevap.headers["X-Frame-Options"] = "DENY"  # başka sitede çerçeveye alınamaz
    cevap.headers["Referrer-Policy"] = "no-referrer"
    if request.url.path not in ("/docs", "/redoc"):
        # Bu API yalnız JSON döner. /docs ise betiklerini dışarıdan yükler.
        cevap.headers["Content-Security-Policy"] = (
            "default-src 'none'; frame-ancestors 'none'"
        )
    return cevap
