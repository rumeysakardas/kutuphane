import { useOturum } from '../context/oturum';
import type { Kitap } from '../tipler';

/** Katalogdaki düğmenin adı kullanıcıya ve kitabın durumuna göre değişir. */
export function useKitapEylemi(kitap: Kitap) {
  const { kullanici } = useOturum();
  const rafta = kitap.raftakiSayisi > 0;
  const eylem = kullanici?.rol === 'kutuphaneci' ? 'Yönet' : rafta ? 'Ödünç al' : 'Sıraya gir';
  return { eylem, rafta };
}
