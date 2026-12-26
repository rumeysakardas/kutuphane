"""Veritabanı bağlantısı ve istek başına oturum."""
from collections.abc import Generator

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.ayarlar import ayarlar


def arama_metni(metin: str) -> str:
    """Aramada büyük/küçük harf ve ı/i farkını yok sayar.

    SQLite'ın LIKE'ı yalnız İngilizce harfleri eşler; Ş ile ş ona göre farklıdır.
    """
    return metin.replace("İ", "i").replace("I", "i").replace("ı", "i").lower()


@event.listens_for(Engine, "connect")
def baglantiyi_hazirla(baglanti, _kayit) -> None:
    """SQLite yabancı anahtarları her bağlantıda ayrıca açılmazsa denetlemez."""
    baglanti.execute("PRAGMA foreign_keys=ON")
    # SQL içinden func.arama_metni(...) olarak çağrılır
    baglanti.create_function("arama_metni", 1, arama_metni, deterministic=True)


engine = create_engine(
    ayarlar.veritabani_url, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
