import { useEffect } from 'react';
import { Link, useOutletContext } from 'react-router';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KayitTablosu } from '../bilesenler/KayitTablosu';
import { OduncKarti } from '../bilesenler/OduncKarti';
import { OduncTablosu } from '../bilesenler/OduncTablosu';
import { UyeKarti } from '../bilesenler/UyeKarti';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useApi } from '../hooks/useApi';
import type { CanliBildirim } from '../hooks/useCanliBildirim';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import { gecikmisMi, tarihBicimle } from '../tarih';
import type { Odunc, Rezervasyon } from '../tipler';

const REZERVASYON_METNI: Record<Rezervasyon['durum'], string> = {
  bekliyor: 'Sırada',
  hazir: 'Hazır, ödünç alabilirsiniz',
  iptal: 'İptal edildi',
  tamamlandi: 'Tamamlandı',
};

export function HesabimSayfasi() {
  const { kullanici } = useOturum();
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const oduncler = useYukle<Odunc[]>('/oduncler/benim');
  const rezervasyonlar = useYukle<Rezervasyon[]>('/rezervasyonlar/benim');
  // Canlı bildirim gelince rezervasyonun durumu da değişmiştir
  const canliBildirim = useOutletContext<CanliBildirim | null>();
  const rezervasyonlariYenile = rezervasyonlar.yenile;
  useEffect(() => {
    if (canliBildirim) rezervasyonlariYenile();
  }, [canliBildirim, rezervasyonlariYenile]);

  async function uzat(odunc: Odunc) {
    const tamam = await calistir(async () => {
      const yeni = await api<Odunc>(`/oduncler/${odunc.id}/uzat`, { metot: 'POST' });
      return `Yeni son iade tarihi: ${tarihBicimle(yeni.sonIadeTarihi)}`;
    });
    if (tamam) oduncler.yenile();
  }

  async function iptalEt(rezervasyon: Rezervasyon) {
    const tamam = await calistir(async () => {
      await api(`/rezervasyonlar/${rezervasyon.id}`, { metot: 'DELETE' });
      return 'Rezervasyon iptal edildi.';
    });
    if (tamam) rezervasyonlar.yenile();
  }

  const aktifler = oduncler.veri?.filter((o) => o.durum === 'aktif') ?? [];
  const gecmis = oduncler.veri?.filter((o) => o.durum !== 'aktif') ?? [];

  return (
    <>
      <div className="sayfa-basi yanli">
        <div>
          <h1>Ödünçlerim</h1>
          <p>Kitapları son iade tarihine kadar kütüphaneye getirin. Bekleyeni olmayan kitabın süresi bir kez 7 gün uzar.</p>
        </div>
        {kullanici && (
          <UyeKarti kullanici={kullanici} elinde={aktifler.length} geciken={aktifler.filter(gecikmisMi).length} />
        )}
      </div>
      <BildirimKutusu bildirim={bildirim} />

      <section>
        <h2>Elimdeki kitaplar</h2>
        {oduncler.veri === null ? (
          <YuklemeDurumu {...oduncler} />
        ) : aktifler.length === 0 ? (
          <p className="bos">
            Şu an ödünç aldığınız kitap yok. <Link to="/">Kitaplara göz atın</Link>
          </p>
        ) : (
          <div className="izgara">
            {aktifler.map((o) => (
              <OduncKarti key={o.id} odunc={o}>
                {o.uzatildi ? (
                  <p>Süresi bir kez uzatıldı.</p>
                ) : (
                  <button type="button" className="ikincil" disabled={mesgul} onClick={() => uzat(o)}>
                    7 gün uzat
                  </button>
                )}
              </OduncKarti>
            ))}
          </div>
        )}
      </section>

      <section>
        {rezervasyonlar.veri === null ? (
          <YuklemeDurumu {...rezervasyonlar} />
        ) : (
          <KayitTablosu
            baslik="Rezervasyonlarım"
            bosMetin="Rezervasyonunuz yok."
            satirlar={rezervasyonlar.veri.map((r) => ({
              ...r,
              metin: REZERVASYON_METNI[r.durum],
              iyi: r.durum === 'hazir',
              islem: (r.durum === 'bekliyor' || r.durum === 'hazir') && (
                <button type="button" className="tehlike" disabled={mesgul} onClick={() => iptalEt(r)}>
                  İptal et
                </button>
              ),
            }))}
          />
        )}
      </section>

      {gecmis.length > 0 && (
        <section>
          <OduncTablosu baslik="İade ettiklerim" oduncler={gecmis} />
        </section>
      )}
    </>
  );
}
