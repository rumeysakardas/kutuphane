import { Link } from 'react-router';
import type { Kitap } from '../tipler';
import { KitapKapagi } from './KitapKapagi';

export function KitapKarti({ kitap }: { kitap: Kitap }) {
  const rafta = kitap.raftakiSayisi > 0;
  return (
    <article className="kitap">
      <KitapKapagi baslik={kitap.baslik} yazar={kitap.yazar} />
      <h3>
        <Link to={`/kitaplar/${kitap.id}`}>{kitap.baslik}</Link>
      </h3>
      <p>
        {kitap.yazar}, {kitap.yayinYili}
      </p>
      <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>
        {rafta ? `Rafta ${kitap.raftakiSayisi} nüsha` : 'Rafta yok'}
      </span>
    </article>
  );
}
