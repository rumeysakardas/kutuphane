import { Link } from 'react-router';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KayitTablosu } from '../bilesenler/KayitTablosu';
import { OduncKarti } from '../bilesenler/OduncKarti';
import { OduncTablosu } from '../bilesenler/OduncTablosu';
import { Sayilar } from '../bilesenler/Sayilar';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useApi } from '../hooks/useApi';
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
      <div className="bant sade">
        <h1>Ödünçlerim</h1>
        <p>
          {kullanici?.kullaniciAdi}, üye numaranız <strong>{kullanici?.id}</strong>
        </p>
      </div>
      {oduncler.veri && rezervasyonlar.veri && (
        <Sayilar
          kalemler={[
            { ad: 'Elimdeki kitap', sayi: aktifler.length },
            { ad: 'Geciken', sayi: aktifler.filter(gecikmisMi).length, uyari: true },
            { ad: 'Sıradaki rezervasyon', sayi: rezervasyonlar.veri.filter((r) => r.durum === 'bekliyor' || r.durum === 'hazir').length },
          ]}
        />
      )}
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
