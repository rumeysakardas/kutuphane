import { Link } from 'react-router';
import type { KitapDetay, Nusha, NushaDurumu } from '../tipler';

const DURUMLAR: Record<NushaDurumu, { metin: string; sinif: string }> = {
  rafta: { metin: 'Rafta', sinif: 'iyi' },
  oduncte: { metin: 'Ödünçte', sinif: 'notr' },
  kayip: { metin: 'Kayıp', sinif: 'kotu' },
};

interface NushaTablosuProps {
  kitap: KitapDetay;
  mesgul?: boolean;
  /** Verilirse kütüphaneci işlemleri de görünür. */
  durumDegistir?: (nusha: Nusha) => void;
  sil?: (nusha: Nusha) => void;
}

export function NushaTablosu({ kitap, mesgul, durumDegistir, sil }: NushaTablosuProps) {
  if (kitap.nushalar.length === 0) return <p className="bos">Bu kitabın henüz nüshası yok.</p>;
  return (
    <div className="tablo-kap">
      <table>
        <caption>Nüshalar</caption>
        <thead>
          <tr>
            <th scope="col">Yer numarası</th>
            <th scope="col">Barkod</th>
            <th scope="col">Durum</th>
            {durumDegistir && <th scope="col">İşlem</th>}
          </tr>
        </thead>
        <tbody>
          {kitap.nushalar.map((n) => (
            <tr key={n.id}>
              <td>{kitap.yerNumarasi}</td>
              <td>
                <code>{n.barkod}</code>
              </td>
              <td>
                <span className={`rozet ${DURUMLAR[n.durum].sinif}`}>{DURUMLAR[n.durum].metin}</span>
              </td>
              {durumDegistir && sil && (
                <td>
                  <div className="satir-islemleri">
                    {n.durum === 'rafta' && <Link to={`/kutuphaneci?barkod=${encodeURIComponent(n.barkod)}`}>Ödünç ver</Link>}
                    {n.durum === 'oduncte' ? (
                      <Link to={`/kutuphaneci?iade=${encodeURIComponent(n.barkod)}`}>İade al</Link>
                    ) : (
                      <>
                        <button type="button" className="metin" disabled={mesgul} onClick={() => durumDegistir(n)}>
                          {n.durum === 'kayip' ? 'Bulundu, rafa koy' : 'Kayıp işaretle'}
                        </button>
                        <button type="button" className="metin kotu" disabled={mesgul} onClick={() => sil(n)}>
                          Nüshayı sil
                        </button>
                      </>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
