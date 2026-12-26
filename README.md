# Kampüs Kütüphanesi Ödünç ve Rezervasyon Sistemi

WP (IST4017) dönem projesi. React + TypeScript ön yüz, FastAPI + SQLite arka uç.

**Durum:** Başlangıç iskeleti. Katalog, ödünç ve giriş özellikleri henüz yok.

## Gereksinimler
Python 3.12 (64-bit), Node.js 24 (en az 22)

## Sunucu (PowerShell)
```powershell
cd sunucu
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
copy .env.example .env   # sonra SECRET_KEY değerini değiştirin
.venv\Scripts\python -m uvicorn app.main:app --reload
```
API belgesi: http://localhost:8000/docs

Testler: `.venv\Scripts\python -m pytest`

## İstemci
```powershell
cd istemci
npm install
npm run dev
```
Adres: http://localhost:5173
