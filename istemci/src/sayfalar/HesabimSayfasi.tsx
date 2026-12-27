import { Link } from 'react-router';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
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
  hazir: 'Hazır, kütüphaneden alabilirsiniz',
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

  const aktifler = oduncler.veri?.filter((o) => o.durum === 'aktif');
  const bekleyenler = rezervasyonlar.veri?.filter(
    (r) => r.durum === 'bekliyor' || r.durum === 'hazir',
  );

  return (
    <>
      <div className="bant sade">
        <h1>Hesabım</h1>
        <p>
          {kullanici?.kullaniciAdi}, üye numaranız <strong>{kullanici?.id}</strong>
        </p>
      </div>
      {aktifler && bekleyenler && (
        <Sayilar
          kalemler={[
            { ad: 'Elimdeki kitap', sayi: aktifler.length },
            { ad: 'Geciken', sayi: aktifler.filter(gecikmisMi).length, uyari: true },
            { ad: 'Rezervasyon', sayi: bekleyenler.length },
          ]}
        />
      )}
      <BildirimKutusu bildirim={bildirim} />

      <section>
        {oduncler.veri === null ? (
          <YuklemeDurumu {...oduncler} />
        ) : oduncler.veri.length === 0 ? (
          <p className="bos">Henüz ödünç aldığınız kitap yok.</p>
        ) : (
          <OduncTablosu
            baslik="Ödünçlerim"
            oduncler={oduncler.veri}
            islem={(o) =>
              o.durum === 'aktif' && !o.uzatildi && !gecikmisMi(o) ? (
                <button type="button" className="ikincil" disabled={mesgul} onClick={() => uzat(o)}>
                  7 gün uzat
                </button>
              ) : null
            }
          />
        )}
      </section>

      <section>
        {rezervasyonlar.veri === null ? (
          <YuklemeDurumu {...rezervasyonlar} />
        ) : rezervasyonlar.veri.length === 0 ? (
          <p className="bos">Rezervasyonunuz yok.</p>
        ) : (
          <div className="tablo-kap">
            <table>
              <caption>Rezervasyonlarım</caption>
              <thead>
                <tr>
                  <th scope="col">Kitap</th>
                  <th scope="col">Tarih</th>
                  <th scope="col">Durum</th>
                  <th scope="col">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {rezervasyonlar.veri.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="kitap-hucre">
                        <KitapKapagi baslik={r.kitapBaslik} mini />
                        <Link to={`/kitaplar/${r.kitapId}`}>{r.kitapBaslik}</Link>
                      </div>
                    </td>
                    <td>{tarihBicimle(r.olusturmaZamani)}</td>
                    <td>
                      <span className={`rozet ${r.durum === 'hazir' ? 'iyi' : 'notr'}`}>
                        {REZERVASYON_METNI[r.durum]}
                      </span>
                    </td>
                    <td>
                      {(r.durum === 'bekliyor' || r.durum === 'hazir') && (
                        <button type="button" className="tehlike" disabled={mesgul} onClick={() => iptalEt(r)}>
                          İptal et
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
