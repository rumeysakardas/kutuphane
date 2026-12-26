"""Testler gerçek .env dosyasına ihtiyaç duymaz."""
import os

os.environ["SECRET_KEY"] = "yalnizca-testler-icin-uzun-bir-anahtar"
os.environ["VERITABANI_URL"] = "sqlite://"
