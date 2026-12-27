import { useOturum } from '../context/oturum';
import type { Kitap } from '../tipler';

/** Katalogdaki düğmenin adı kullanıcıya ve kitabın durumuna göre değişir. */
export function useKitapEylemi(kitap: Kitap, sizde: boolean) {
  const { kullanici } = useOturum();
  const rafta = kitap.raftakiSayisi > 0;
  const musait = rafta && !sizde;
  const eylem =
    kullanici?.rol === 'kutuphaneci' ? 'Yönet' : sizde ? 'Sizde' : rafta ? 'Ödünç al' : 'Sıraya gir';
  return { eylem, rafta, musait };
}
