import { Link } from 'react-router';
import type { Kitap } from '../tipler';
import { KitapKapagi } from './KitapKapagi';
import { useKitapEylemi } from './kitapEylemi';

export function KitapKarti({ kitap, sizde }: { kitap: Kitap; sizde: boolean }) {
  const { eylem, rafta, musait } = useKitapEylemi(kitap, sizde);
  const adres = `/kitaplar/${kitap.id}`;
  return (
    <article className="kitap">
      <KitapKapagi {...kitap} kitapId={kitap.id} />
      <h3>
        <Link to={adres}>{kitap.baslik}</Link>
      </h3>
      <p>
        {kitap.yazar}, {kitap.yayinYili}
      </p>
      <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>
        {rafta ? `Rafta ${kitap.raftakiSayisi} nüsha` : 'Rafta yok'}
      </span>
      <Link className={musait ? 'dugme' : 'dugme ikincil'} to={adres} aria-label={`${eylem}: ${kitap.baslik}`}>
        {eylem}
      </Link>
    </article>
  );
}
