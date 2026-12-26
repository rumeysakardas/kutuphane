"""Veritabanı bağlantısı ve istek başına oturum."""
from collections.abc import Generator

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.ayarlar import ayarlar


@event.listens_for(Engine, "connect")
def yabanci_anahtarlari_ac(baglanti, _kayit) -> None:
    """SQLite yabancı anahtarları her bağlantıda ayrıca açılmazsa denetlemez."""
    baglanti.execute("PRAGMA foreign_keys=ON")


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
