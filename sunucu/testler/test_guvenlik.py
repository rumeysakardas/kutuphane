from app import guvenlik_katmani


def giris_dene(istemci, sifre: str):
    return istemci.post("/auth/token", data={"username": "ayse", "password": sifre})


def test_altinci_hatali_giris_429(istemci, uye):
    kodlar = [giris_dene(istemci, "yanlis-sifre").status_code for _ in range(6)]
    assert kodlar == [401] * 5 + [429]
    # Doğru şifre de beklemeli; yoksa saldırgan doğru tahmini anlardı
    cevap = giris_dene(istemci, "deneme-sifre")
    assert cevap.status_code == 429
    assert 1 <= int(cevap.headers["Retry-After"]) <= 61


def test_sure_dolunca_giris_yeniden_acilir(istemci, uye, monkeypatch):
    for _ in range(5):
        giris_dene(istemci, "yanlis-sifre")
    simdi = guvenlik_katmani.time.monotonic()
    monkeypatch.setattr(guvenlik_katmani.time, "monotonic", lambda: simdi + 61)
    assert giris_dene(istemci, "deneme-sifre").status_code == 200


def test_basarili_girisler_sinira_sayilmaz(istemci, uye):
    kodlar = {giris_dene(istemci, "deneme-sifre").status_code for _ in range(8)}
    assert kodlar == {200}


def test_guvenlik_basliklari(istemci):
    basliklar = istemci.get("/kitaplar").headers
    assert basliklar["X-Content-Type-Options"] == "nosniff"
    assert basliklar["X-Frame-Options"] == "DENY"
    assert "default-src 'none'" in basliklar["Content-Security-Policy"]
    # /docs dışarıdan betik yükler, CSP onu bozmamalı
    assert "Content-Security-Policy" not in istemci.get("/docs").headers


def test_bekleme_suresi_tarayiciya_acik(istemci):
    """Geri sayım bu başlığı okur; başka kökene ayrıca açılmazsa görünmez."""
    cevap = istemci.get("/saglik", headers={"Origin": "http://localhost:5173"})
    assert cevap.headers["access-control-expose-headers"] == "Retry-After"
