import { Link } from 'react-router';
import { useOturum } from '../context/oturum';
import type { Kitap } from '../tipler';
import { KitapKapagi } from './KitapKapagi';

export function KitapKarti({ kitap }: { kitap: Kitap }) {
  const { kullanici } = useOturum();
  const rafta = kitap.raftakiSayisi > 0;
  const eylem = kullanici?.rol === 'kutuphaneci' ? 'Yönet' : rafta ? 'Ödünç al' : 'Sıraya gir';
  const adres = `/kitaplar/${kitap.id}`;
  return (
    <article className="kitap">
      <KitapKapagi baslik={kitap.baslik} yazar={kitap.yazar} />
      <h3>
        <Link to={adres}>{kitap.baslik}</Link>
      </h3>
      <p>
        {kitap.yazar}, {kitap.yayinYili}
      </p>
      <span className={`rozet ${rafta ? 'iyi' : 'notr'}`}>
        {rafta ? `Rafta ${kitap.raftakiSayisi} nüsha` : 'Rafta yok'}
      </span>
      <Link className={rafta ? 'dugme' : 'dugme ikincil'} to={adres} aria-label={`${eylem}: ${kitap.baslik}`}>
        {eylem}
      </Link>
    </article>
  );
}
