"""Örnek veri yükler: python -m app.tohum (yalnız boş veritabanında çalışır)."""
from datetime import datetime, timedelta
from itertools import count

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.guvenlik import sifre_ozetle
from app.kunye import barkod_uret
from app.kutuphane_servisi import ODUNC_SURESI, UZATMA_SURESI
from app.orm_modeller import Kitap, Kullanici, Nusha, Odunc, Rezervasyon
from app.veritabani import Base, SessionLocal, engine

# kullanıcı adı, şifre, rol. Yalnız yerel deneme içindir.
HESAPLAR = [
    ("kutuphaneci", "kutup12345", "kutuphaneci"),
    ("ayse", "ayse12345", "uye"),
    ("zeynep", "zeynep12345", "uye"),
    ("elif", "elif12345", "uye"),
    ("can", "can12345", "uye"),  # yeni üye, hiç kaydı yok
]

# başlık, yazar, yıl, kategori, nüsha sayısı
KITAPLAR = [
    ("Algoritmalara Giriş", "Thomas H. Cormen", 2009, "Bilgisayar & Yazılım", 2),
    ("Temiz Kod", "Robert C. Martin", 2008, "Bilgisayar & Yazılım", 1),
    ("Python ile Programlama", "Örnek Yazar", 2021, "Bilgisayar & Yazılım", 3),
    ("Veritabanı Sistemleri", "Örnek Yazar", 2019, "Bilgisayar & Yazılım", 2),
    ("Bilgisayar Ağları", "Andrew S. Tanenbaum", 2010, "Bilgisayar & Yazılım", 1),
    ("Kürk Mantolu Madonna", "Sabahattin Ali", 1943, "Roman", 2),
    ("Tutunamayanlar", "Oğuz Atay", 1972, "Roman", 1),
    ("Saatleri Ayarlama Enstitüsü", "Ahmet Hamdi Tanpınar", 1961, "Roman", 1),
    ("İnce Memed", "Yaşar Kemal", 1955, "Roman", 2),
    ("Nutuk", "Mustafa Kemal Atatürk", 1927, "Tarih", 2),
    ("Kozmos", "Carl Sagan", 1980, "Bilim", 1),
    ("Zamanın Kısa Tarihi", "Stephen Hawking", 1988, "Bilim", 2),
    ("Çalıkuşu", "Reşat Nuri Güntekin", 1922, "Roman", 2),
    ("Kuyucaklı Yusuf", "Sabahattin Ali", 1937, "Roman", 1),
    ("Huzur", "Ahmet Hamdi Tanpınar", 1949, "Roman", 2),
    ("Suç ve Ceza", "Fyodor Dostoyevski", 1866, "Dünya Klasikleri", 2),
    ("1984", "George Orwell", 1949, "Dünya Klasikleri", 3),
    ("Küçük Prens", "Antoine de Saint-Exupéry", 1943, "Dünya Klasikleri", 2),
    ("Dönüşüm", "Franz Kafka", 1915, "Dünya Klasikleri", 1),
    ("Türlerin Kökeni", "Charles Darwin", 1859, "Bilim", 0),
    ("Gen Bencildir", "Richard Dawkins", 1976, "Bilim", 1),
    ("Sapiens", "Yuval Noah Harari", 2011, "Tarih", 2),
    ("Semaver", "Sait Faik Abasıyanık", 1936, "Öykü ve Şiir", 1),
    ("Otuz Beş Yaş", "Cahit Sıtkı Tarancı", 1946, "Öykü ve Şiir", 1),
]


# üye, kitap, kaç gün önce alındı, süresi uzatıldı mı, kaç gün önce iade edildi
ODUNCLER = [
    ("ayse", "Temiz Kod", 20, False, None),  # 6 gün gecikti, rafta başka nüsha yok
    ("ayse", "Kürk Mantolu Madonna", 3, False, None),  # süresi uzatılabilir
    ("ayse", "Huzur", 40, False, 30),  # zamanında iade edildi
    ("ayse", "Kuyucaklı Yusuf", 10, False, 1),  # iade edildi, sıradakine ayrıldı
    ("zeynep", "Tutunamayanlar", 5, False, None),
    ("zeynep", "Küçük Prens", 16, True, None),  # 7 gün uzatıldığı için gecikmedi
    ("zeynep", "Suç ve Ceza", 60, False, 40),  # geç iade edildi
    ("elif", "Saatleri Ayarlama Enstitüsü", 13, False, None),  # yarın son gün
    ("elif", "Dönüşüm", 1, False, None),
    ("elif", "Sapiens", 8, False, None),  # üçüncü kitap: ödünç limiti dolu
]

# üye, kitap, durum. Liste sırası bekleme sırasıdır.
REZERVASYONLAR = [
    ("zeynep", "Temiz Kod", "bekliyor"),
    ("elif", "Temiz Kod", "bekliyor"),  # sırada ikinci
    ("zeynep", "Kuyucaklı Yusuf", "hazir"),
    ("ayse", "Dönüşüm", "iptal"),
]

# İnce Memed'in bir nüshası rafta kalır, Otuz Beş Yaş'ın tek nüshası kayıptır
KAYIPLAR = ["İnce Memed", "Otuz Beş Yaş"]


def ornek_hareketler(
    db: Session, kisiler: dict[str, Kullanici], kitaplar: dict[str, Kitap]
) -> None:
    """Ödünç, rezervasyon ve kayıp örnekleri."""
    simdi = datetime.now()

    def raftaki(baslik: str) -> Nusha:
        return next(n for n in kitaplar[baslik].nushalar if n.durum == "rafta")

    for uye, baslik, gun, uzatildi, iade_gunu in ODUNCLER:
        nusha = raftaki(baslik)
        alis = simdi - timedelta(days=gun)
        sure = ODUNC_SURESI + (UZATMA_SURESI if uzatildi else timedelta())
        odunc = Odunc(
            nusha=nusha,
            kullanici=kisiler[uye],
            alis_tarihi=alis.isoformat(),
            son_iade_tarihi=(alis + sure).isoformat(),
            uzatildi=uzatildi,
        )
        if iade_gunu is None:
            nusha.durum = "oduncte"
        else:
            odunc.durum = "iade_edildi"
            odunc.iade_tarihi = (simdi - timedelta(days=iade_gunu)).isoformat()
        db.add(odunc)

    for uye, baslik, durum in REZERVASYONLAR:
        db.add(
            Rezervasyon(
                kitap=kitaplar[baslik],
                kullanici=kisiler[uye],
                olusturma_zamani=(simdi - timedelta(days=2)).isoformat(),
                durum=durum,
            )
        )

    for baslik in KAYIPLAR:
        raftaki(baslik).durum = "kayip"


def ornek_veri(db: Session) -> None:
    kisiler = {
        ad: Kullanici(kullanici_adi=ad, sifre_ozeti=sifre_ozetle(sifre), rol=rol)
        for ad, sifre, rol in HESAPLAR
    }
    sira = count(1)
    kitaplar = {
        baslik: Kitap(
            baslik=baslik,
            yazar=yazar,
            isbn=f"978{no:010d}",  # örnek numara, gerçek ISBN değil
            yayin_yili=yil,
            kategori=kategori,
            nushalar=[Nusha(barkod=barkod_uret(next(sira))) for _ in range(adet)],
        )
        for no, (baslik, yazar, yil, kategori, adet) in enumerate(KITAPLAR, 1)
    }
    # Kimlik sırası listedeki sıra olsun diye önce bunlar yazılır
    db.add_all([*kisiler.values(), *kitaplar.values()])
    db.flush()
    ornek_hareketler(db, kisiler, kitaplar)
    db.commit()


def tohumla() -> None:
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.execute(select(Kullanici)).scalars().first() is not None:
            print("Veritabanı dolu, örnek veri eklenmedi.")
            return
        ornek_veri(db)
        print(f"{len(HESAPLAR)} hesap ve {len(KITAPLAR)} kitap eklendi.")


if __name__ == "__main__":
    tohumla()
