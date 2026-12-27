import type { ReactNode } from 'react';
import { KitapKapagi } from './KitapKapagi';

const RESIMDEKILER = [
  ['Kozmos', 'Carl Sagan'],
  ['İnce Memed', 'Yaşar Kemal'],
  ['1984', 'George Orwell'],
  ['Küçük Prens', 'Antoine de Saint-Exupéry'],
  ['Huzur', 'Ahmet Hamdi Tanpınar'],
  ['Çalıkuşu', 'Reşat Nuri Güntekin'],
];

/** Giriş ve kayıt sayfalarının ortak düzeni: solda form, sağda kapaklar. */
export function KapiDuzeni({ children }: { children: ReactNode }) {
  return (
    <div className="kapi">
      <div className="kapi-form">{children}</div>
      <div className="kapi-resim">
        {RESIMDEKILER.map(([baslik, yazar]) => (
          <KitapKapagi key={baslik} baslik={baslik} yazar={yazar} />
        ))}
      </div>
    </div>
  );
}
