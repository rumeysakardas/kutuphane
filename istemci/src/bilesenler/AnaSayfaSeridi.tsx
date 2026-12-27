import { Link } from 'react-router';
import { useOturum } from '../context/oturum';
import { useYukle } from '../hooks/useYukle';
import { gecikmisMi, kalanGun } from '../tarih';
import type { Odunc } from '../tipler';
import { KitapKapagi } from './KitapKapagi';

const ADIMLAR = [
  ['Kitabı seç', 'Katalogda arayın, rafta olup olmadığını hemen görün.'],
  ['Ödünç al', 'Tek düğmeyle alın, kitap 14 günlüğüne sizindir.'],
  ['İade et', 'Kitabı süresi dolmadan getirin ya da 7 gün uzatın.'],
];

/** Ana sayfadaki şerit: role göre ödünç işlemlerine götürür. */
export function AnaSayfaSeridi() {
  const { kullanici } = useOturum();
  if (kullanici?.rol === 'uye') return <UyeSeridi />;
  if (kullanici?.rol === 'kutuphaneci') return <KutuphaneciSeridi />;
  return (
    <div className="bant serit">
      <ol className="adimlar">
        {ADIMLAR.map(([baslik, metin]) => (
          <li key={baslik}>
            <h2>{baslik}</h2>
            <p>{metin}</p>
          </li>
        ))}
      </ol>
      <Link className="dugme" to="/kayit">
        Üye ol
      </Link>
    </div>
  );
}

function UyeSeridi() {
  const { veri } = useYukle<Odunc[]>('/oduncler/benim');
  const eldekiler = veri?.filter((o) => o.durum === 'aktif') ?? [];
  return (
    <div className="bant serit">
      {eldekiler.length === 0 ? (
        <p>Elinizde kitap yok. Rafta olan bir kitabı seçip “Ödünç al” düğmesine basın.</p>
      ) : (
        <ul className="eldekiler" aria-label="Elinizdeki kitaplar">
          {eldekiler.map((o) => (
            <li key={o.id}>
              <KitapKapagi baslik={o.kitapBaslik} kitapId={o.kitapId} kapakNo={o.kapakNo} mini />
              <span>
                <strong>{o.kitapBaslik}</strong>
                <br />
                {gecikmisMi(o) ? 'Süresi geçti' : `${kalanGun(o)} gün kaldı`}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Link className="dugme" to="/hesabim">
        Ödünçlerime git
      </Link>
    </div>
  );
}

function KutuphaneciSeridi() {
  const { veri } = useYukle<Odunc[]>('/oduncler?gecikmis=true&boyut=100');
  return (
    <div className="bant serit">
      <p>{veri?.length ? `${veri.length} kitabın iadesi gecikti.` : 'Geciken kitap yok.'}</p>
      <Link className="dugme" to="/kutuphaneci">
        Ödünç ve iade işlemleri
      </Link>
    </div>
  );
}
