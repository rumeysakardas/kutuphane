import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { tarihBicimle } from '../tarih';
import { KitapKapagi } from './KitapKapagi';

interface Satir {
  id: number;
  kitapId: number;
  kitapBaslik: string;
  olusturmaZamani: string;
  metin: string;
  iyi: boolean;
  islem: ReactNode;
}

interface KayitTablosuProps {
  baslik: string;
  bosMetin: string;
  satirlar: Satir[];
}

/** Üyenin rezervasyonları gibi kitaba bağlı kayıtların tablosu. */
export function KayitTablosu({ baslik, bosMetin, satirlar }: KayitTablosuProps) {
  if (satirlar.length === 0) {
    return (
      <>
        <h2>{baslik}</h2>
        <p className="bos">{bosMetin}</p>
      </>
    );
  }
  return (
    <div className="tablo-kap">
      <table>
        <caption>{baslik}</caption>
        <thead>
          <tr>
            <th scope="col">Kitap</th>
            <th scope="col">Tarih</th>
            <th scope="col">Durum</th>
            <th scope="col">İşlem</th>
          </tr>
        </thead>
        <tbody>
          {satirlar.map((s) => (
            <tr key={s.id}>
              <td>
                <div className="kitap-hucre">
                  <KitapKapagi baslik={s.kitapBaslik} mini />
                  <Link to={`/kitaplar/${s.kitapId}`}>{s.kitapBaslik}</Link>
                </div>
              </td>
              <td>{tarihBicimle(s.olusturmaZamani)}</td>
              <td>
                <span className={`rozet ${s.iyi ? 'iyi' : 'notr'}`}>{s.metin}</span>
              </td>
              <td>{s.islem}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
