import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { gecikmisMi, tarihBicimle } from '../tarih';
import type { Odunc } from '../tipler';

interface OduncTablosuProps {
  baslik: string;
  oduncler: Odunc[];
  uyeGoster?: boolean;
  islem: (odunc: Odunc) => ReactNode;
}

export function OduncTablosu({ baslik, oduncler, uyeGoster, islem }: OduncTablosuProps) {
  return (
    <div className="tablo-kap">
      <table>
        <caption>{baslik}</caption>
        <thead>
          <tr>
            <th scope="col">Kitap</th>
            <th scope="col">Barkod</th>
            {uyeGoster && <th scope="col">Üye</th>}
            <th scope="col">Son iade</th>
            <th scope="col">Durum</th>
            <th scope="col">İşlem</th>
          </tr>
        </thead>
        <tbody>
          {oduncler.map((o) => {
            const gecikmis = gecikmisMi(o);
            return (
              <tr key={o.id} className={gecikmis ? 'gecikmis' : undefined}>
                <td>
                  <Link to={`/kitaplar/${o.kitapId}`}>{o.kitapBaslik}</Link>
                </td>
                <td>{o.barkod}</td>
                {uyeGoster && (
                  <td>
                    {o.kullaniciAdi} (no {o.kullaniciId})
                  </td>
                )}
                <td>{tarihBicimle(o.sonIadeTarihi)}</td>
                <td>
                  {gecikmis ? (
                    <span className="rozet kotu">Gecikti</span>
                  ) : o.durum === 'aktif' ? (
                    <span className="rozet iyi">Aktif</span>
                  ) : (
                    <span className="rozet notr">
                      İade edildi{o.iadeTarihi && `, ${tarihBicimle(o.iadeTarihi)}`}
                    </span>
                  )}
                </td>
                <td>{islem(o)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
