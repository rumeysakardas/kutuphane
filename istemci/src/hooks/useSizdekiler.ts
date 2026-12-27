import { useOturum } from '../context/oturum';
import type { Odunc } from '../tipler';
import { useYukle } from './useYukle';

/** Üyenin elindeki kitapların kimlikleri. Üye girişi yoksa istek atılmaz, küme boştur. */
export function useSizdekiler(): Set<number> {
  const { kullanici } = useOturum();
  const { veri } = useYukle<Odunc[]>(kullanici?.rol === 'uye' ? '/oduncler/benim' : null);
  return new Set(veri?.filter((o) => o.durum === 'aktif').map((o) => o.kitapId));
}
