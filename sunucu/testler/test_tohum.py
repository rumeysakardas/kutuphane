from datetime import datetime

import pytest
from sqlalchemy import select

from app import tohum
from app.orm_modeller import Kitap, Odunc
from testler.conftest import SIFRE_OZETI


@pytest.fixture
def ornek(db, monkeypatch):
    monkeypatch.setattr(tohum, "sifre_ozetle", lambda _sifre: SIFRE_OZETI)
    tohum.ornek_veri(db)
    return db


def test_nusha_durumu_oduncle_tutarli(ornek):
    for kitap in ornek.scalars(select(Kitap)):
        for nusha in kitap.nushalar:
            aktif = sum(o.durum == "aktif" for o in nusha.oduncler)
            assert aktif == (1 if nusha.durum == "oduncte" else 0)


def test_her_senaryodan_ornek_var(ornek):
    simdi = datetime.now().isoformat()
    aktif = ornek.scalars(select(Odunc).where(Odunc.durum == "aktif")).all()
    assert [o.kitap_baslik for o in aktif if o.son_iade_tarihi < simdi] == ["Temiz Kod"]
    assert sum(o.kullanici_adi == "elif" for o in aktif) == 3  # limit dolu
    assert any(o.uzatildi for o in aktif)

    kitaplar = {k.baslik: k for k in ornek.scalars(select(Kitap))}
    assert kitaplar["Temiz Kod"].raftaki_sayisi == 0
    assert kitaplar["Türlerin Kökeni"].nushalar == []
    assert [n.durum for n in kitaplar["Otuz Beş Yaş"].nushalar] == ["kayip"]
    durumlar = {r.durum for k in kitaplar.values() for r in k.rezervasyonlar}
    assert durumlar == {"bekliyor", "hazir", "iptal"}
