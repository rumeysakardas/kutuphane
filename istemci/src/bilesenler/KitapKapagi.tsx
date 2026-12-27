import { kapakSec } from '../kapaklar/kapakSec';

interface KitapKapagiProps {
  baslik: string;
  yazar?: string;
  /** Tablolardaki küçük kapakta yazı okunmaz, bu yüzden gösterilmez. */
  mini?: boolean;
}

/** Çizimle üretilen kitap kapağı. Süs sayılır; başlık sayfada ayrıca yazılıdır. */
export function KitapKapagi({ baslik, yazar, mini }: KitapKapagiProps) {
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
