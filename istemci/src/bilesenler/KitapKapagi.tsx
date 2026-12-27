import { useState } from 'react';
import { kapakAdresi } from '../api/istemci';
import { kapakSec } from '../kapaklar/kapakSec';

interface KitapKapagiProps {
  baslik: string;
  yazar?: string;
  /** Tablolardaki küçük kapakta yazı okunmaz, bu yüzden gösterilmez. */
  mini?: boolean;
  kitapId?: number;
  kapakNo?: number | null;
}

/** Web'den indirilmiş kapak, yoksa çizimle üretilen kapak. Süs sayılır; başlık sayfada ayrıca yazılıdır. */
export function KitapKapagi({ baslik, yazar, mini, kitapId, kapakNo }: KitapKapagiProps) {
  const [bozuk, setBozuk] = useState<number | null>(null);
  if (kitapId && kapakNo && bozuk !== kapakNo) {
    return (
      <div className={mini ? 'kapak mini' : 'kapak'} aria-hidden="true">
        <img src={kapakAdresi(kitapId, kapakNo)} alt="" loading="lazy" onError={() => setBozuk(kapakNo)} />
      </div>
    );
  }
  const { zemin, yazi, cizim } = kapakSec(baslik);
  // En uzun kelime satıra sığsın diye yazı gerekirse küçülür (cqw: kapak genişliğinin %1'i)
  const enUzun = Math.max(...baslik.split(' ').map((kelime) => kelime.length));
  const boy = `${Math.max(6, Math.min(11, 128 / enUzun))}cqw`;
  return (
    <div className={mini ? 'kapak mini' : 'kapak'} style={{ background: zemin, color: yazi }} aria-hidden="true">
      <svg viewBox={mini ? '20 116 160 180' : '0 0 200 300'} preserveAspectRatio="xMidYMid slice">
        {cizim}
      </svg>
      {!mini && (
        <div className="kapak-yazi">
          <b style={{ fontSize: boy }}>{baslik}</b>
          {yazar && <span>{yazar}</span>}
        </div>
      )}
    </div>
  );
}
