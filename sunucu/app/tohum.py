"""Örnek veri yükler: python -m app.tohum (yalnız boş veritabanında çalışır)."""
from datetime import datetime, timedelta

from sqlalchemy import select

from app.guvenlik import sifre_ozetle
from app.orm_modeller import Kitap, Kullanici, Nusha, Odunc, Rezervasyon, Talep
from app.veritabani import Base, SessionLocal, engine

# kullanıcı adı, şifre, rol. Yalnız yerel deneme içindir.
HESAPLAR = [
    ("kutuphaneci", "kutup12345", "kutuphaneci"),
    ("ayse", "ayse12345", "uye"),
    ("mehmet", "mehmet12345", "uye"),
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
    ("Türlerin Kökeni", "Charles Darwin", 1859, "Bilim", 1),
    ("Gen Bencildir", "Richard Dawkins", 1976, "Bilim", 1),
    ("Sapiens", "Yuval Noah Harari", 2011, "Tarih", 2),
    ("Semaver", "Sait Faik Abasıyanık", 1936, "Öykü ve Şiir", 1),
    ("Otuz Beş Yaş", "Cahit Sıtkı Tarancı", 1946, "Öykü ve Şiir", 1),
]


def tohumla() -> None:
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.execute(select(Kullanici)).scalars().first() is not None:
            print("Veritabanı dolu, örnek veri eklenmedi.")
            return

        kisiler = [
            Kullanici(kullanici_adi=ad, sifre_ozeti=sifre_ozetle(sifre), rol=rol)
            for ad, sifre, rol in HESAPLAR
        ]
        kitaplar = [
            Kitap(
                baslik=baslik,
                yazar=yazar,
                isbn=f"978{no:010d}",  # örnek numara, gerçek ISBN değil
                yayin_yili=yil,
                kategori=kategori,
                nushalar=[
                    Nusha(barkod=f"KTP{no:03d}-{i}") for i in range(1, adet + 1)
                ],
            )
            for no, (baslik, yazar, yil, kategori, adet) in enumerate(KITAPLAR, 1)
        ]
        db.add_all(kisiler + kitaplar)

        _, ayse, mehmet = kisiler
        simdi = datetime.now()
        # (üye, kitap sırası, kaç gün önce alındı): 20 gün önceki gecikmiştir
        for uye, sira, gun in [(ayse, 1, 20), (ayse, 5, 3), (mehmet, 6, 5)]:
            nusha = kitaplar[sira].nushalar[0]
            nusha.durum = "oduncte"
            alis = simdi - timedelta(days=gun)
            db.add(
                Odunc(
                    nusha=nusha,
                    kullanici=uye,
                    alis_tarihi=alis.isoformat(),
                    son_iade_tarihi=(alis + timedelta(days=14)).isoformat(),
                )
            )
        db.add(
            Rezervasyon(
                kitap=kitaplar[1], kullanici=mehmet, olusturma_zamani=simdi.isoformat()
            )
        )
        db.add(
            Talep(
                kitap=kitaplar[8], kullanici=mehmet, olusturma_zamani=simdi.isoformat()
            )
        )
        db.commit()
        print(f"{len(kisiler)} hesap ve {len(kitaplar)} kitap eklendi.")


if __name__ == "__main__":
    tohumla()
