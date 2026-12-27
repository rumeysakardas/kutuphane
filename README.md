# Kampüs Kütüphanesi Ödünç ve Rezervasyon Sistemi

WP (IST4017) dönem projesi, Proje 1. Üyeler katalogda arama yapar, rafta kalmayan kitapları
rezerve eder; kütüphaneci kitapları yönetir, ödünç verir, iade alır ve gecikmeleri izler.

Ön yüz React + TypeScript (Vite), arka uç FastAPI + SQLAlchemy + SQLite, kimlik doğrulama JWT.

## Kurulum

Gerekenler: Python 3.12 (64-bit), Node.js 24 (en az 22). Komutlar PowerShell içindir.

```powershell
cd sunucu
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
copy .env.example .env
```

`.env` içindeki `SECRET_KEY` değerini rastgele bir metinle değiştirin. Üretmek için:
`py -c "import secrets; print(secrets.token_hex(32))"`

```powershell
cd ..\istemci
npm install
```

## Çalıştırma

Sunucu (`sunucu` klasöründe):

```powershell
.venv\Scripts\python -m app.tohum
.venv\Scripts\python -m uvicorn app.main:app --reload
```

İlk komut örnek veriyi yükler ve yalnız boş veritabanında çalışır. Sıfırlamak için sunucuyu
durdurup `kutuphane.db` dosyasını silin, komutu yeniden çalıştırın.

İstemci (ikinci bir terminalde, `istemci` klasöründe):

```powershell
npm run dev
```

Uygulama: http://localhost:5173, API belgesi: http://localhost:8000/docs

### Deneme hesapları

| Rol | Kullanıcı adı | Şifre |
|---|---|---|
| Kütüphaneci | kutuphaneci | kutup12345 |
| Üye (gecikmiş ödüncü var) | ayse | ayse12345 |
| Üye (sırada bekliyor, bir kitabı ayrıldı) | zeynep | zeynep12345 |
| Üye (3 kitapla limiti dolu) | elif | elif12345 |
| Yeni üye (kaydı yok) | can | can12345 |

Giriş sayfasında önce "Üye" ya da "Kütüphaneci" seçilir.

### Örnek verideki durumlar

| Durum | Nerede görülür |
|---|---|
| Gecikmiş ödünç | `ayse`, Temiz Kod (6 gün) |
| Rafta yok, sırada iki kişi var | Temiz Kod: önce `zeynep`, sonra `elif` |
| İade edildi, sıradaki üyeye ayrıldı | Kuyucaklı Yusuf: `zeynep` alabilir, `can` alırsa 409 |
| Süresi uzatılmış ödünç | `zeynep`, Küçük Prens |
| Son günü yaklaşan ödünç | `elif`, Saatleri Ayarlama Enstitüsü |
| Ödünç limiti dolu | `elif`: dördüncü kitap 409 döner |
| Zamanında ve geç iade | `ayse`, Huzur; `zeynep`, Suç ve Ceza |
| İptal edilmiş rezervasyon | `ayse`, Dönüşüm |
| Kayıp nüsha | İnce Memed (1/2), Otuz Beş Yaş (tek nüsha) |
| Nüshası olmayan kitap | Türlerin Kökeni |

### Testler

```powershell
cd sunucu
.venv\Scripts\python -m pytest
cd ..\istemci
npx tsc --noEmit
npm run build
```

## Uç noktalar

| Metot | Yol | Erişim |
|---|---|---|
| POST | `/auth/kayit`, `/auth/token` | Herkes |
| GET | `/auth/ben` | Giriş yapan |
| GET | `/kitaplar?kategori=&q=&rafta=&sayfa=&boyut=` | Herkes |
| GET | `/kitaplar/sayi`, `/kitaplar/kategoriler`, `/kitaplar/{id}`, `/kitaplar/{id}/kapak`, `/siniflar` | Herkes |
| GET | `/web-katalog?q=` | Kütüphaneci |
| PUT, DELETE | `/kitaplar/{id}/kapak` | Kütüphaneci |
| POST, PUT, DELETE | `/kitaplar`, `/kitaplar/{id}` | Kütüphaneci |
| POST | `/kitaplar/{id}/nushalar` | Kütüphaneci |
| GET | `/nushalar?barkod=` | Kütüphaneci |
| PATCH, DELETE | `/nushalar/{id}` | Kütüphaneci |
| POST, GET | `/oduncler?gecikmis=&aktif=&barkod=` | Kütüphaneci |
| POST | `/oduncler/{id}/iade` | Kütüphaneci |
| GET, POST | `/oduncler/benim` | Üye |
| POST | `/oduncler/{id}/uzat` | Üye (sahibi) |
| POST | `/rezervasyonlar` | Üye |
| GET | `/rezervasyonlar/benim` | Üye |
| DELETE | `/rezervasyonlar/{id}` | Üye (sahibi) |

## Ödünç akışı nasıl denenir

1. `can` ile girin, rafta olan bir kitabı açıp "Ödünç al" düğmesine basın: kitap hemen 14 günlüğüne sizindir.
2. "Ödünçlerim" sayfasında kalan günü görün.
3. `kutuphaneci` ile girin, "Ödünç ve iade" sayfasında kitabı iade alın.

Kütüphaneci de bankoda barkod ve üye numarasıyla ödünç verebilir.

## Kitap ekleme nasıl denenir

1. `kutuphaneci` ile girin, "Kitap ekle" sayfasını açın.
2. ISBN (ör. `9789750719387`), kitap adı ya da yazar yazıp "Web'de ara" düğmesine basın (internet gerekir).
3. Sonucu seçin, bilgileri denetleyin, konu ve nüsha sayısını girip kaydedin.

- **Barkod**, 14 hanedir: `3` + kurum kodu (4) + sıra (8) + denetim rakamı (Luhn). Kurum kodu `.env`
  içindeki `KURUM_KODU`'dur; `0061` örnek değerdir.
- **Yer numarası**, Dewey konu numarası + yazar soyadının ilk üç harfi + yıldır: `894.3533 ALİ 1943`.

## Ek puan maddeleri ve nasıl denenir

- **E3, güvenlik sertleştirme:** Yanlış şifreyle 5 kez giriş yapın; altıncı deneme 429 döner ve
  kaç saniye bekleneceğini yazar. Sınır `.env` içindeki `GIRIS_SINIRI` ile değişir. Güvenlik
  başlıkları için: `curl -i http://localhost:8000/kitaplar`. Tehdit modeli rapordadır.
- **E4, metin araması:** Katalogda "YAŞAR" ya da "yaşar" arayın; adres `?q=...` olur, sonuç kategori ve
  sayfayla birlikte çalışır.
- **E5, süre uzatma:** `ayse` ile girip Ödünçlerim sayfasında "7 gün uzat" düğmesine basın. İkinci
  uzatma, gecikmiş ödünç ve bekleyeni olan kitap 409 döner.

## Kitap kapakları

Kütüphaneci kitabı web'de bulursa kapak Open Library'den bir kez indirilir ve veritabanında saklanır;
ziyaretçinin tarayıcısı dış siteye bağlanmaz. Kapağı olmayan kitap `istemci/src/kapaklar/` içindeki
SVG çizimlerden birini, uyan yoksa başlıktan hesaplanan genel deseni kullanır.

## Bilinen eksikler

- "Hazır" rezervasyonda başka üye kitabı kendisi alamaz, ancak kütüphaneci bankodan verebilir.
- Kitap ya da nüsha silinince geçmiş ödünç kayıtları da silinir.
- Token 60 dakika geçerlidir, yenileme yoktur; süre dolunca yeniden giriş yapılır.
- Hatalı giriş sayacı bellektedir; sunucu yeniden başlayınca sıfırlanır.
- Web araması Open Library'ye bağlıdır; Türkçe kitapların bir bölümü ya da kapağı orada yoktur.
- Rezervasyon sırası gelince ayrıca bildirim gönderilmez; durum Ödünçlerim sayfasında görünür.

## Kaynaklar

- IST4017 Web Programlama ders notları ve dönem projesi belgesi
- Kitap bilgileri ve web kapakları: [Open Library](https://openlibrary.org/developers/api) arama, kitap ve kapak API'leri
- Yazı tipleri: [Literata](https://fontsource.org/fonts/literata) ve [Figtree](https://fontsource.org/fonts/figtree) (Fontsource)
- Sunucu kütüphaneleri: [FastAPI](https://fastapi.tiangolo.com), [Pydantic](https://docs.pydantic.dev),
  [SQLAlchemy](https://docs.sqlalchemy.org), [PyJWT](https://pyjwt.readthedocs.io), [bcrypt](https://github.com/pyca/bcrypt),
  [pytest](https://docs.pytest.org)
- İstemci kütüphaneleri: [React](https://react.dev), [React Router](https://reactrouter.com), [Vite](https://vite.dev),
  [TypeScript](https://www.typescriptlang.org)
- Yer numarası için Dewey onlu sınıflama, barkodun denetim rakamı için Luhn (mod 10) yöntemi
- Yapay zekâ kullanım beyanı: `rapor/rapor.pdf`, 9. bölüm
