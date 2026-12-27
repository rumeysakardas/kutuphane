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
| Üye (bekleyen rezervasyonu var) | mehmet | mehmet12345 |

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
| GET | `/kitaplar?kategori=&q=&sayfa=&boyut=` | Herkes |
| GET | `/kitaplar/sayi`, `/kitaplar/kategoriler`, `/kitaplar/{id}` | Herkes |
| POST, PUT, DELETE | `/kitaplar`, `/kitaplar/{id}` | Kütüphaneci |
| POST | `/kitaplar/{id}/nushalar` | Kütüphaneci |
| GET | `/nushalar?barkod=` | Kütüphaneci |
| PATCH, DELETE | `/nushalar/{id}` | Kütüphaneci |
| POST, GET | `/oduncler?gecikmis=&aktif=&barkod=` | Kütüphaneci |
| POST | `/oduncler/{id}/iade` | Kütüphaneci |
| GET | `/oduncler/benim` | Üye |
| POST | `/oduncler/{id}/uzat` | Üye (sahibi) |
| POST | `/talepler` | Üye |
| GET | `/talepler/benim` | Üye |
| DELETE | `/talepler/{id}` | Üye (sahibi) |
| GET | `/talepler` | Kütüphaneci |
| POST | `/talepler/{id}/onayla`, `/talepler/{id}/reddet` | Kütüphaneci |
| POST | `/rezervasyonlar` | Üye |
| GET | `/rezervasyonlar/benim` | Üye |
| DELETE | `/rezervasyonlar/{id}` | Üye (sahibi) |

## Ödünç akışı nasıl denenir

1. `mehmet` ile girin, rafta olan bir kitabı açıp "Ödünç al" düğmesine basın: talep oluşur.
2. `kutuphaneci` ile girin, "Ödünç ve iade" sayfasında talebi onaylayın: kitap 14 günlüğüne verilir.
3. `mehmet` ile "Ödünçlerim" sayfasında kalan günü görün; iadeyi kütüphaneci alır.

Kütüphaneci talep olmadan da barkod ve üye numarasıyla ödünç verebilir.

## Ek puan maddeleri ve nasıl denenir

- **E3, güvenlik sertleştirme:** Yanlış şifreyle 5 kez giriş yapın; altıncı deneme 429 döner ve
  kaç saniye bekleneceğini yazar. Sınır `.env` içindeki `GIRIS_SINIRI` ile değişir. Güvenlik
  başlıkları için: `curl -i http://localhost:8000/kitaplar`. Tehdit modeli rapordadır.
- **E4, metin araması:** Katalogda "YAŞAR" ya da "yaşar" arayın; adres `?q=...` olur, sonuç kategori ve
  sayfayla birlikte çalışır.
- **E5, süre uzatma:** `ayse` ile girip Ödünçlerim sayfasında "7 gün uzat" düğmesine basın. İkinci
  uzatma, gecikmiş ödünç ve bekleyeni olan kitap 409 döner.

## Kitap kapakları

Kapaklar telifli görseller değil, `istemci/src/kapaklar/cizimler.tsx` içindeki SVG çizimlerdir.
`kapakSec` başlığa uyan çizimi seçer; uyan yoksa başlıktan hesaplanan renk ve genel desen kullanılır.
Böylece yeni eklenen kitap da kapaksız kalmaz. Yazı tipleri (Literata, Figtree) projeyle birlikte gelir.

## Bilinen eksikler

- "Hazır" rezervasyon nüshayı kilitlemez; kütüphanecinin sıradaki üyeyi gözetmesi gerekir.
- Kitap ya da nüsha silinince geçmiş ödünç kayıtları da silinir.
- Token 60 dakika geçerlidir, yenileme yoktur; süre dolunca yeniden giriş yapılır.
- Hatalı giriş sayacı bellektedir; sunucu yeniden başlayınca sıfırlanır.
- Kitaba fotoğraf kapak yüklenemez.
- Canlı bildirim (WebSocket) yoktur; sayfa yenilenince güncel durum görünür.
