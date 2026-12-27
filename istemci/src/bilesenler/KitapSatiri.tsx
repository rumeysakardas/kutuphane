import { Link } from 'react-router';
import type { Kitap } from '../tipler';
import { KitapKapagi } from './KitapKapagi';
import { useKitapEylemi } from './kitapEylemi';

/** Liste görünümü: künye solda, durum ve düğme hep sağda aynı yerde. */
export function KitapSatiri({ kitap, sizde }: { kitap: Kitap; sizde: boolean }) {
  const { eylem, rafta, musait } = useKitapEylemi(kitap, sizde);
  const adres = `/kitaplar/${kitap.id}`;
  return (
    <article className="kitap-satiri">
      <KitapKapagi {...kitap} kitapId={kitap.id} />
      <div>
        <h3>
          <Link to={adres}>{kitap.baslik}</Link>
        </h3>
        <p>
          {kitap.yazar}, {kitap.yayinYili}
        </p>
        <p className="ipucu">
          {kitap.kategori}. Yer numarası <strong>{kitap.yerNumarasi}</strong>
        </p>
      </div>
      <div className="satir-durum">
        <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>
          {rafta ? `Rafta ${kitap.raftakiSayisi} nüsha` : 'Rafta yok'}
        </span>
        <Link className={musait ? 'dugme' : 'dugme ikincil'} to={adres} aria-label={`${eylem}: ${kitap.baslik}`}>
          {eylem}
        </Link>
      </div>
    </article>
  );
}
