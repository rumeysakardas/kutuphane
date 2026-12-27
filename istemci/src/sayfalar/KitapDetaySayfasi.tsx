import { Link, useParams } from 'react-router';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
import { KitapKarti } from '../bilesenler/KitapKarti';
import { KitapYonetimi } from '../bilesenler/KitapYonetimi';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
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
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const { veri: kitap, hata, yenile } = useYukle<KitapDetay>(`/kitaplar/${id}`);

  if (!kitap) return <YuklemeDurumu hata={hata} yenile={yenile} />;

  const kategoriSorgusu = String(new URLSearchParams({ kategori: kitap.kategori }));
  const rezerveEt = () =>
    calistir(async () => {
      await api('/rezervasyonlar', { metot: 'POST', govde: { kitapId: kitap.id } });
      return 'Rezervasyonunuz alındı. Sıranızı Hesabım sayfasından izleyebilirsiniz.';
    });

  const { zemin, yazi } = kapakSec(kitap.baslik);
  return (
    <>
      <div className="bant kunye" style={{ background: zemin, color: yazi }}>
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
