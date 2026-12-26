import { Link } from 'react-router';
import type { Kitap } from '../tipler';

export function KitapKarti({ kitap }: { kitap: Kitap }) {
  const rafta = kitap.raftakiSayisi > 0;
  return (
    <article className="kart">
      <p className="ust-bilgi">{kitap.kategori}</p>
      <h2>
        <Link to={`/kitaplar/${kitap.id}`}>{kitap.baslik}</Link>
      </h2>
      <p>
        {kitap.yazar}, {kitap.yayinYili}
      </p>
      <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>
        {rafta ? `Rafta ${kitap.raftakiSayisi} nüsha` : 'Rafta yok'}
      </span>
    </article>
  );
}
