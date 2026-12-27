import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { gecenYuzde, gecikmisMi, kalanGun, tarihBicimle } from '../tarih';
import type { Odunc } from '../tipler';
import { KitapKapagi } from './KitapKapagi';

/** Üyenin elindeki kitap: kapak, kalan süre ve varsa işlem düğmesi. */
export function OduncKarti({ odunc, children }: { odunc: Odunc; children?: ReactNode }) {
  const gecikmis = gecikmisMi(odunc);
  const kalan = kalanGun(odunc);
  return (
    <article className={gecikmis ? 'odunc-karti gecikmis' : 'odunc-karti'}>
      <KitapKapagi baslik={odunc.kitapBaslik} kitapId={odunc.kitapId} kapakNo={odunc.kapakNo} />
      <div>
        <h3>
          <Link to={`/kitaplar/${odunc.kitapId}`}>{odunc.kitapBaslik}</Link>
        </h3>
        <p className="kalan">
          {gecikmis ? `${Math.max(1, -kalan)} gün gecikti` : kalan === 0 ? 'Bugün son gün' : `${kalan} gün kaldı`}
        </p>
        <div className="sure" aria-hidden="true">
          <i style={{ width: `${gecenYuzde(odunc)}%` }} />
        </div>
        <p>Son iade {tarihBicimle(odunc.sonIadeTarihi)}</p>
        {gecikmis ? <p>Lütfen kitabı kütüphaneye getirin.</p> : children}
      </div>
    </article>
  );
}
