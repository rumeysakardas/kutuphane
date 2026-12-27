import { Link, useParams } from 'react-router';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
import { KitapKarti } from '../bilesenler/KitapKarti';
import { KitapYonetimi } from '../bilesenler/KitapYonetimi';
import { NushaTablosu } from '../bilesenler/NushaTablosu';
import { OduncKutusu } from '../bilesenler/OduncKutusu';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useOturum } from '../context/oturum';
import { useSizdekiler } from '../hooks/useSizdekiler';
import { useYukle } from '../hooks/useYukle';
import { kapakSec } from '../kapaklar/kapakSec';
import type { Kitap, KitapDetay } from '../tipler';

export function KitapDetaySayfasi() {
  const { id } = useParams();
  const { kullanici } = useOturum();
  const { veri: kitap, hata, yenile } = useYukle<KitapDetay>(`/kitaplar/${id}`);

  if (!kitap) return <YuklemeDurumu hata={hata} yenile={yenile} />;

  const kategoriSorgusu = String(new URLSearchParams({ kategori: kitap.kategori }));
  const { zemin, yazi } = kapakSec(kitap.baslik);
  const raftaki = kitap.nushalar.find((n) => n.durum === 'rafta');
  const rafta = kitap.raftakiSayisi > 0;
  return (
    <>
      <nav className="ekmek" aria-label="Konum">
        <Link to="/">Katalog</Link>
        <Link to={`/?${kategoriSorgusu}`}>{kitap.kategori}</Link>
        <span aria-current="page">{kitap.baslik}</span>
      </nav>
      <div className="bant kunye" style={{ background: zemin, color: yazi }}>
        <KitapKapagi {...kitap} kitapId={kitap.id} />
        <div className="kunye-metin">
          <h1>{kitap.baslik}</h1>
          <p>{kitap.yazar}</p>
          <dl className="kunye-listesi">
            <div>
              <dt>Yayın yılı</dt>
              <dd>{kitap.yayinYili}</dd>
            </div>
            <div>
              <dt>Konu</dt>
              <dd>{kitap.kategori}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{kitap.isbn}</dd>
            </div>
          </dl>
        </div>
        <aside className="odunc-kutusu" aria-label="Ödünç durumu">
          <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>{rafta ? 'Rafta' : 'Rafta yok'}</span>
          <p>
            {kitap.raftakiSayisi} / {kitap.nushalar.length} nüsha rafta
          </p>
          <p>
            Yer numarası <strong className="yer-no">{kitap.yerNumarasi}</strong>
          </p>
          {kullanici?.rol === 'uye' && <OduncKutusu kitap={kitap} yenile={yenile} />}
          {kullanici?.rol === 'kutuphaneci' && rafta && (
            <Link className="dugme" to={`/kutuphaneci?barkod=${raftaki?.barkod}`}>
              Üyeye ödünç ver
            </Link>
          )}
          {!kullanici && (
            <Link className="dugme" to="/giris" state={{ nereden: `/kitaplar/${kitap.id}` }}>
              {rafta ? 'Ödünç almak için giriş yapın' : 'Sıraya girmek için giriş yapın'}
            </Link>
          )}
          <p className="ipucu">Ödünç süresi 14 gündür, bir kez 7 gün uzatılabilir.</p>
        </aside>
      </div>

      {kullanici?.rol === 'kutuphaneci' ? (
        <KitapYonetimi kitap={kitap} yenile={yenile} />
      ) : (
        <section>
          <NushaTablosu kitap={kitap} />
        </section>
      )}
      <BenzerKitaplar kitap={kitap} sorgu={kategoriSorgusu} />
    </>
  );
}

function BenzerKitaplar({ kitap, sorgu }: { kitap: Kitap; sorgu: string }) {
  const sizdekiler = useSizdekiler();
  const { veri } = useYukle<Kitap[]>(`/kitaplar?${sorgu}&boyut=7`);
  const digerleri = veri?.filter((k) => k.id !== kitap.id).slice(0, 6);
  if (!digerleri?.length) return null;
  return (
    <section>
      <h2>Aynı kategoriden</h2>
      <div className="kitaplar">
        {digerleri.map((k) => (
          <KitapKarti key={k.id} kitap={k} sizde={sizdekiler.has(k.id)} />
        ))}
      </div>
    </section>
  );
}
