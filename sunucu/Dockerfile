FROM python:3.12-slim
WORKDIR /uygulama
# Önce bağımlılıklar: kod değişince bu katman yeniden kurulmaz
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
# Uygulama yönetici (root) olarak çalışmaz
RUN useradd --system uygulama && mkdir /veri && chown uygulama /veri
USER uygulama
# Tohum yalnız boş veritabanını doldurur.
# --proxy-headers: hız sınırı nginx'in değil ziyaretçinin IP'sini görür.
CMD ["sh", "-c", "python -m app.tohum && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips='*'"]
