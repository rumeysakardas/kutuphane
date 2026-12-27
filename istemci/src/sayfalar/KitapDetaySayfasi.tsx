import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
import { KitapKarti } from '../bilesenler/KitapKarti';
import { KitapYonetimi } from '../bilesenler/KitapYonetimi';
import { OduncKutusu } from '../bilesenler/OduncKutusu';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useYukle } from '../hooks/useYukle';
import { kapakSec } from '../kapaklar/kapakSec';
import type { Kitap, KitapDetay, NushaDurumu } from '../tipler';

const DURUMLAR: Record<NushaDurumu, { metin: string; sinif: string }> = {
  rafta: { metin: 'Rafta', sinif: 'iyi' },
  oduncte: { metin: 'Ödünçte', sinif: 'notr' },
  kayip: { metin: 'Kayıp', sinif: 'kotu' },
};

export function KitapDetaySayfasi() {
  const { id } = useParams();
  const { kullanici } = useOturum();
  const { veri: kitap, hata, yenile } = useYukle<KitapDetay>(`/kitaplar/${id}`);

  if (!kitap) return <YuklemeDurumu hata={hata} yenile={yenile} />;

  const kategoriSorgusu = String(new URLSearchParams({ kategori: kitap.kategori }));
  const { zemin, yazi } = kapakSec(kitap.baslik);
  const renkler = { '--kapak-zemin': zemin, '--kapak-yazi': yazi } as CSSProperties;
  return (
    <>
      <div className="bant kunye" style={{ background: zemin, color: yazi, ...renkler }}>
        <KitapKapagi baslik={kitap.baslik} yazar={kitap.yazar} />
        <div className="kunye-metin">
          <h1>{kitap.baslik}</h1>
          <p>{kitap.yazar}</p>
          <dl className="bilgiler">
            <div>
              <dt>Kategori</dt>
              <dd>
                <Link to={`/?${kategoriSorgusu}`}>{kitap.kategori}</Link>
              </dd>
            </div>
            <div>
              <dt>Yayın yılı</dt>
              <dd>{kitap.yayinYili}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{kitap.isbn}</dd>
            </div>
            <div>
              <dt>Rafta</dt>
              <dd>
                {kitap.raftakiSayisi} / {kitap.nushalar.length} nüsha
              </dd>
            </div>
          </dl>
          {kullanici?.rol === 'uye' && <OduncKutusu kitap={kitap} yenile={yenile} />}
          {!kullanici && (
            <Link className="dugme buyuk" to="/giris" state={{ nereden: `/kitaplar/${kitap.id}` }}>
              {kitap.raftakiSayisi > 0 ? 'Ödünç almak için giriş yapın' : 'Sıraya girmek için giriş yapın'}
            </Link>
          )}
        </div>
      </div>

      <section>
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
                  {kullanici?.rol === 'kutuphaneci' && <th scope="col">İşlem</th>}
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
                    {kullanici?.rol === 'kutuphaneci' && (
                      <td>
                        {n.durum === 'rafta' && (
                          <Link className="dugme ikincil" to={`/kutuphaneci?barkod=${encodeURIComponent(n.barkod)}`}>
                            Ödünç ver
                          </Link>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {kullanici?.rol === 'kutuphaneci' && <KitapYonetimi kitap={kitap} yenile={yenile} />}
      <BenzerKitaplar kitap={kitap} sorgu={kategoriSorgusu} />
    </>
  );
}

function BenzerKitaplar({ kitap, sorgu }: { kitap: Kitap; sorgu: string }) {
  const { veri } = useYukle<Kitap[]>(`/kitaplar?${sorgu}&boyut=7`);
  const digerleri = veri?.filter((k) => k.id !== kitap.id).slice(0, 6);
  if (!digerleri?.length) return null;
  return (
    <section>
      <h2>Aynı kategoriden</h2>
      <div className="kitaplar">
        {digerleri.map((k) => (
          <KitapKarti key={k.id} kitap={k} />
        ))}
      </div>
    </section>
  );
}
