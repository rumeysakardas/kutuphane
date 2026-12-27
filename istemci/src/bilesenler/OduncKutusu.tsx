import { Link } from 'react-router';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import { tarihBicimle } from '../tarih';
import type { KitapDetay, Odunc, Talep } from '../tipler';
import { BildirimKutusu } from './BildirimKutusu';

/** Kitap sayfasında üyenin yapabileceği işlem: ödünç iste, geri çek ya da rezerve et. */
export function OduncKutusu({ kitap }: { kitap: KitapDetay }) {
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const talepler = useYukle<Talep[]>('/talepler/benim');
  const oduncler = useYukle<Odunc[]>('/oduncler/benim');
  const talep = talepler.veri?.find((t) => t.kitapId === kitap.id && t.durum === 'bekliyor');
  const odunc = oduncler.veri?.find((o) => o.kitapId === kitap.id && o.durum === 'aktif');

  async function talepEt() {
    const tamam = await calistir(async () => {
      await api('/talepler', { metot: 'POST', govde: { kitapId: kitap.id } });
      return 'Talebiniz alındı. Kütüphaneci onaylayınca kitap 14 günlüğüne sizin.';
    });
    if (tamam) talepler.yenile();
  }

  async function geriCek(id: number) {
    const tamam = await calistir(async () => {
      await api(`/talepler/${id}`, { metot: 'DELETE' });
      return 'Talebiniz geri çekildi.';
    });
    if (tamam) talepler.yenile();
  }

  const rezerveEt = () =>
    calistir(async () => {
      await api('/rezervasyonlar', { metot: 'POST', govde: { kitapId: kitap.id } });
      return 'Rezervasyonunuz alındı. Sıranızı Ödünçlerim sayfasından izleyebilirsiniz.';
    });

  if (talepler.yukleniyor || oduncler.yukleniyor) return <p role="status">Yükleniyor…</p>;
  return (
    <>
      {odunc ? (
        <p>
          <strong>Bu kitap sizde.</strong> Son iade {tarihBicimle(odunc.sonIadeTarihi)}.{' '}
          <Link to="/hesabim">Ödünçlerime git</Link>
        </p>
      ) : talep ? (
        <>
          <p>
            <strong>Talebiniz kütüphanecinin onayını bekliyor.</strong>
          </p>
          <button type="button" disabled={mesgul} onClick={() => geriCek(talep.id)}>
            Talebi geri çek
          </button>
        </>
      ) : kitap.raftakiSayisi > 0 ? (
        <button type="button" className="buyuk" disabled={mesgul} onClick={talepEt}>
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
