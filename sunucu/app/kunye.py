"""Kütüphane numaraları: nüshanın barkodu ve kitabın raftaki yer numarası."""
from app.ayarlar import ayarlar

# Konu -> Dewey onlu sınıflama numarası
SINIFLAR = {
    "Bilgisayar & Yazılım": "005",
    "Felsefe": "100",
    "Psikoloji": "150",
    "Din": "200",
    "Toplum Bilimleri": "300",
    "Eğitim": "370",
    "Dil": "400",
    "Bilim": "500",
    "Matematik": "510",
    "Fizik": "530",
    "Tıp ve Sağlık": "610",
    "Mühendislik": "620",
    "Sanat": "700",
    "Dünya Klasikleri": "808.8",
    "Öykü ve Şiir": "894.35",
    "Roman": "894.3533",
    "Coğrafya ve Gezi": "910",
    "Biyografi": "920",
    "Tarih": "900",
}
GENEL_KONULAR = "000"  # listede olmayan konu


def yer_numarasi(kategori: str, yazar: str, yil: int) -> str:
    """Konu numarası + yazar soyadının ilk üç harfi + yıl: 894.3533 ALİ 1943"""
    ilk_yazar = yazar.split(",")[0].split()
    soyad = ilk_yazar[-1] if ilk_yazar else ""
    # Python'da "i".upper() "I" verir; Türkçede büyüğü "İ"dir
    kod = soyad.replace("i", "İ").upper()[:3]
    return " ".join([SINIFLAR.get(kategori, GENEL_KONULAR), kod, str(yil)])


def denetim_rakami(rakamlar: str) -> int:
    """Luhn (mod 10): yanlış yazılan tek bir rakam barkodu geçersiz kılar."""
    toplam = 0
    for sira, rakam in enumerate(reversed(rakamlar)):
        deger = int(rakam) * (2 if sira % 2 == 0 else 1)
        toplam += deger - 9 if deger > 9 else deger
    return -toplam % 10


def barkod_oneki() -> str:
    return "3" + ayarlar.kurum_kodu  # 3: kitap (üye kartlarında 2 kullanılır)


def barkod_uret(sira: int) -> str:
    """14 hane: 3 + kurum (4) + sıra (8) + denetim rakamı"""
    govde = f"{barkod_oneki()}{sira:08d}"
    return f"{govde}{denetim_rakami(govde)}"


def barkod_sirasi(barkod: str) -> int:
    return int(barkod[5:13])
