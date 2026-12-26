import { Link, useParams } from 'react-router';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KitapYonetimi } from '../bilesenler/KitapYonetimi';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import type { KitapDetay, NushaDurumu } from '../tipler';

const DURUMLAR: Record<NushaDurumu, { metin: string; sinif: string }> = {
  rafta: { metin: 'Rafta', sinif: 'iyi' },
  oduncte: { metin: 'Ödünçte', sinif: 'notr' },
  kayip: { metin: 'Kayıp', sinif: 'kotu' },
};

export function KitapDetaySayfasi() {
  const { id } = useParams();
  const { kullanici } = useOturum();
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const { veri: kitap, hata, yenile } = useYukle<KitapDetay>(`/kitaplar/${id}`);

  if (!kitap) return <YuklemeDurumu hata={hata} yenile={yenile} />;

  const rezerveEt = () =>
    calistir(async () => {
      await api('/rezervasyonlar', { metot: 'POST', govde: { kitapId: kitap.id } });
      return 'Rezervasyonunuz alındı. Sıranızı Hesabım sayfasından izleyebilirsiniz.';
    });

  return (
    <>
      <p className="ust-bilgi">{kitap.kategori}</p>
      <h1>{kitap.baslik}</h1>
      <p>
        {kitap.yazar}, {kitap.yayinYili}. ISBN {kitap.isbn}
      </p>

      {kitap.nushalar.length === 0 ? (
        <p className="bos">Bu kitabın henüz nüshası yok.</p>
      ) : (
        <div className="tablo-kap">
          <table>
            <caption>Nüshalar</caption>
            <thead>
              <tr>
                <th scope="col">Barkod</th>
                <th scope="col">Durum</th>
              </tr>
            </thead>
            <tbody>
              {kitap.nushalar.map((n) => (
                <tr key={n.id}>
                  <td>{n.barkod}</td>
                  <td>
                    <span className={`rozet ${DURUMLAR[n.durum].sinif}`}>
                      {DURUMLAR[n.durum].metin}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {kullanici?.rol !== 'kutuphaneci' &&
        (kitap.raftakiSayisi > 0 ? (
          <p>Rafta nüsha var, kitabı kütüphaneden ödünç alabilirsiniz.</p>
        ) : kullanici ? (
          <button type="button" disabled={mesgul} onClick={rezerveEt}>
            Rezerve et
          </button>
        ) : (
          <p>
            Rezervasyon için <Link to="/giris" state={{ nereden: `/kitaplar/${kitap.id}` }}>giriş yapın</Link>.
          </p>
        ))}
      <BildirimKutusu bildirim={bildirim} />

      {kullanici?.rol === 'kutuphaneci' && <KitapYonetimi kitap={kitap} yenile={yenile} />}
    </>
  );
}
