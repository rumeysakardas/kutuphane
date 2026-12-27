"""Open Library'de kitap arar ve kapak indirir (openlibrary.org, anahtar istemez).

Adresler burada sabittir; kullanıcıdan yalnız arama metni ve kapak numarası
gelir. Böylece sunucu istenen herhangi bir adrese yönlendirilemez (SSRF).
"""
import json
import re
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import HTTPException

from app.modeller import WebKitap

ARAMA = "https://openlibrary.org/search.json"
BASKI = "https://openlibrary.org/api/books"
KAPAK = "https://covers.openlibrary.org/b/id/{no}-L.jpg"
ALANLAR = "title,author_name,first_publish_year,cover_i,isbn"
ZAMAN_ASIMI = 10
EN_BUYUK_KAPAK = 3_000_000


def _indir(adres: str, sinir: int = 5_000_000) -> bytes:
    istek = Request(adres, headers={"User-Agent": "library-catalog/1.0"})
    with urlopen(istek, timeout=ZAMAN_ASIMI) as cevap:
        veri = cevap.read(sinir + 1)
    if len(veri) > sinir:
        raise ValueError("Cevap çok büyük")
    return veri


def _json_al(adres: str, **sorgu: str | int) -> dict:
    try:
        return json.loads(_indir(f"{adres}?{urlencode(sorgu)}"))
    except (URLError, OSError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Open Library'ye ulaşılamadı. Bilgileri elle girebilirsiniz.",
        ) from None


def isbn13(isbn: str) -> str | None:
    """10 haneli eski ISBN'i 13 haneye çevirir; geçersizse None."""
    isbn = re.sub(r"[\s-]", "", isbn).upper()
    if re.fullmatch(r"\d{9}[\dX]", isbn):
        govde = "978" + isbn[:9]
        toplam = sum(int(r) * (3 if i % 2 else 1) for i, r in enumerate(govde))
        return f"{govde}{-toplam % 10}"
    return isbn if re.fullmatch(r"97[89]\d{10}", isbn) else None


def _isbn_sec(isbnler: list[str]) -> str | None:
    """Bir eserin çok baskısı olur; Türkiye baskısı (978975, 978605) öne alınır."""
    uygun = [i for i in map(isbn13, isbnler) if i]
    turkiye = [i for i in uygun if i.startswith(("978975", "978605"))]
    return next(iter(turkiye + uygun), None)


def _yil(metin: str) -> int | None:
    bulunan = re.search(r"\b1\d{3}\b|\b20\d{2}\b", metin)
    return int(bulunan.group()) if bulunan else None


def _baski_bul(isbn: str) -> WebKitap | None:
    """ISBN tek bir baskıyı gösterir; başlık o baskının dilinde gelir."""
    veri = _json_al(BASKI, bibkeys=f"ISBN:{isbn}", format="json", jscmd="data")
    kayit = veri.get(f"ISBN:{isbn}")
    if not kayit or not kayit.get("title") or not kayit.get("authors"):
        return None  # yazarsız kayıtlar çoğunlukla hatalı ya da reklamdır
    kapak = re.search(r"/id/(\d+)-", kayit.get("cover", {}).get("medium", ""))
    return WebKitap(
        baslik=kayit["title"],
        yazar=", ".join(y["name"] for y in kayit["authors"][:3]),
        isbn=isbn,
        yayin_yili=_yil(kayit.get("publish_date", "")),
        kapak_no=int(kapak.group(1)) if kapak else None,
    )


def ara(metin: str) -> list[WebKitap]:
    isbn = isbn13(metin)
    if isbn and (baski := _baski_bul(isbn)):
        return [baski]
    q = f"isbn:{isbn}" if isbn else metin
    veri = _json_al(ARAMA, q=q, fields=ALANLAR, limit=12, lang="tr")
    return [
        WebKitap(
            baslik=k["title"],
            yazar=", ".join(k["author_name"][:3]),
            isbn=isbn or _isbn_sec(k.get("isbn", [])),
            yayin_yili=k.get("first_publish_year"),
            kapak_no=k["cover_i"] if k.get("cover_i", 0) > 0 else None,
        )
        for k in veri.get("docs", [])
        if k.get("title") and k.get("author_name")
    ][:8]


def kapak_indir(kapak_no: int) -> bytes | None:
    """JPEG içeriğini döner. Kapak süs sayılır: indirilemezse kayıt durmaz."""
    try:
        veri = _indir(KAPAK.format(no=kapak_no), EN_BUYUK_KAPAK)
    except (URLError, OSError, ValueError):
        return None
    return veri if veri.startswith(b"\xff\xd8\xff") else None
