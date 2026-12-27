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

## Web'de kitap arama nasıl çalışır

Kütüphaneci kitabın bilgilerini elle yazmak yerine web'den getirebilir. Bilgiler,
[Open Library](https://openlibrary.org)'den gelir: Internet Archive'ın yürüttüğü, herkese açık bir kitap
kataloğudur; üyelik ya da API anahtarı istemez.

1. Kütüphaneci ISBN, kitap adı ya da yazar yazar. İstemci bunu `GET /web-katalog?q=` ile sunucuya gönderir.
2. Sunucu (`sunucu/app/web_katalog.py`) Open Library'ye sorar:

   | Ne için | Adres |
   |---|---|
   | ISBN ile tek bir baskı | `https://openlibrary.org/api/books` |
   | Kitap adı ya da yazar; ISBN'le baskı bulunamazsa da | `https://openlibrary.org/search.json` |
   | Kapak görseli | `https://covers.openlibrary.org` |

3. Yazarı olmayan kayıtlar elenir, varsa Türkiye baskısının ISBN'i (978-975, 978-605) seçilir ve en çok
   8 sonuç kapaklarıyla listelenir.
4. Seçilen sonuç yalnız formu doldurur. Web'deki bilgi hatalı olabileceği için kütüphaneci denetler, konuyu
   ve nüsha sayısını kendisi girer.
5. Kaydedince kapak bir kez indirilir ve `kitap_kapaklari` tablosunda saklanır. Kataloğu gezenler kapağı
   Open Library'den değil bu sunucudan alır.

**Neden tarayıcı değil sunucu arıyor?** Yetki sunucuda denetlenir (üye 403 alır) ve kapak veritabanına
yazılır. Dış adresler kodda sabittir; istemci adres gönderemez.

**Open Library'ye ulaşılamazsa** arama 502 döner ve bilgiler elle girilebilir. Yalnız kapak indirilemezse kitap
yine kaydedilir. Kapağı olmayan kitap `istemci/src/kapaklar/` içindeki SVG çizimlerden birini kullanır.

## Bilinen eksikler

- "Hazır" rezervasyonda başka üye kitabı kendisi alamaz, ancak kütüphaneci bankodan verebilir.
- Tek nüshası sırası gelen üyeye ayrılmış kitap için başka üye rezervasyon da yapamaz.
- Gecikmiş kitabı olan üyenin yeni ödünç alması engellenmez.
- ISBN'in yalnız 13 rakam olduğu denetlenir, denetim rakamı doğrulanmaz.
- Kitap ya da nüsha silinince geçmiş ödünç kayıtları da silinir.
- Token 60 dakika geçerlidir, yenileme yoktur; süre dolunca yeniden giriş yapılır.
- Hatalı giriş sayacı bellektedir; sunucu yeniden başlayınca sıfırlanır.
- Web araması Open Library'ye bağlıdır; Türkçe kitapların bir bölümü ya da kapağı orada yoktur.
- Rezervasyon sırası gelince ayrıca bildirim gönderilmez; durum Ödünçlerim sayfasında görünür.

## Kaynaklar

**Ders kaynakları**

- IST4017 Web Programlama ders notları ve dönem projesi belgesi: gereksinimler, teknoloji yığını, proje yapısı

**Web'de arama ve kapaklar**

- [Open Library Books API](https://openlibrary.org/dev/docs/api/books): ISBN'i verilen kitabın adı, yazarı, yılı, kapak numarası
- [Open Library Search API](https://openlibrary.org/dev/docs/api/search): kitap adı ya da yazarla arama
- [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers): kapak görselleri. Kapakların hakları
  yayınevlerine aittir; burada yalnız ders projesinde kitabı tanıtmak için kullanılır.
- Örnek 24 kitabın kapakları web'den alınmamıştır, bu proje için hazırlanmış SVG çizimlerdir.

**Yöntemler** (`sunucu/app/kunye.py`)

- Dewey onlu sınıflama: yer numarasının konu bölümü (ör. 005 bilgisayar, 900 tarih)
- Luhn (mod 10) yöntemi: barkodun son hanesi, yani denetim rakamı

**Kütüphaneler**

| Kütüphane | Projede ne için |
|---|---|
| [FastAPI](https://fastapi.tiangolo.com) | Sunucu uç noktaları ve API belgesi (`/docs`) |
| [Pydantic](https://docs.pydantic.dev) | Girdi doğrulama, camelCase JSON, `.env` ayarları |
| [SQLAlchemy](https://docs.sqlalchemy.org) | Tablolar, ilişkiler ve sorgular (SQLite) |
| [PyJWT](https://pyjwt.readthedocs.io), [bcrypt](https://github.com/pyca/bcrypt) | Oturum token'ı, şifre özeti |
| [pytest](https://docs.pytest.org) | Sunucu testleri |
| [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) | Arayüz |
| [React Router](https://reactrouter.com) | Sayfalar, korumalı rotalar, adresteki süzgeçler |
| [Vite](https://vite.dev) | Geliştirme sunucusu ve derleme |
| [Literata](https://fontsource.org/fonts/literata), [Figtree](https://fontsource.org/fonts/figtree) | Yazı tipleri (Fontsource) |

**Yapay zekâ kullanımı** `rapor/rapor.pdf` dosyasının 9. bölümünde beyan edilmiştir.
