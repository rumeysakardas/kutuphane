import type { Bildirim } from '../hooks/useIslem';

export function BildirimKutusu({ bildirim }: { bildirim: Bildirim | null }) {
  if (!bildirim) return null;
  return (
    <p
      className={`bildirim ${bildirim.tur}`}
      role={bildirim.tur === 'hata' ? 'alert' : 'status'}
    >
      {bildirim.metin}
    </p>
  );
}
