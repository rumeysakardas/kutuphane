import { Link } from 'react-router';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import { tarihBicimle } from '../tarih';
import type { KitapDetay, Odunc } from '../tipler';
import { BildirimKutusu } from './BildirimKutusu';

/** Kitap sayfasında üyenin yapabileceği işlem: ödünç al ya da rezerve et. */
export function OduncKutusu({ kitap, yenile }: { kitap: KitapDetay; yenile: () => void }) {
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const oduncler = useYukle<Odunc[]>('/oduncler/benim');
  const odunc = oduncler.veri?.find((o) => o.kitapId === kitap.id && o.durum === 'aktif');

  async function oduncAl() {
    const tamam = await calistir(async () => {
      const yeni = await api<Odunc>('/oduncler/benim', { metot: 'POST', govde: { kitapId: kitap.id } });
      return `Kitap sizin, iyi okumalar. Raftan ${yeni.barkod} barkodlu nüshayı alın.`;
    });
    if (tamam) {
      oduncler.yenile();
      yenile(); // raftaki nüsha sayısı değişti
    }
  }

  const rezerveEt = () =>
    calistir(async () => {
      await api('/rezervasyonlar', { metot: 'POST', govde: { kitapId: kitap.id } });
      return 'Rezervasyonunuz alındı. Sıranızı Ödünçlerim sayfasından izleyebilirsiniz.';
    });

  if (oduncler.yukleniyor) return <p role="status">Yükleniyor…</p>;
  return (
    <>
      {odunc ? (
        <p>
          <strong>Bu kitap sizde.</strong> Son iade {tarihBicimle(odunc.sonIadeTarihi)}.{' '}
          <Link to="/hesabim">Ödünçlerime git</Link>
        </p>
      ) : kitap.raftakiSayisi > 0 ? (
        <button type="button" className="buyuk" disabled={mesgul} onClick={oduncAl}>
          Ödünç al
        </button>
      ) : (
        <>
          <p>Tüm nüshalar ödünçte. Sıraya girerseniz kitap iade edilince Ödünçlerim sayfanızda görürsünüz.</p>
          <button type="button" className="buyuk" disabled={mesgul} onClick={rezerveEt}>
            Rezerve et
          </button>
        </>
      )}
      <BildirimKutusu bildirim={bildirim} />
    </>
  );
}
