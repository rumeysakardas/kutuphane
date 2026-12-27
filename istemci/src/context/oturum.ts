import { createContext, useContext } from 'react';
import type { Kullanici, Rol } from '../tipler';

export interface OturumDegeri {
  kullanici: Kullanici | null;
  token: string | null;
  girisYap: (kullaniciAdi: string, sifre: string, beklenenRol?: Rol) => Promise<void>;
  cikisYap: () => void;
}

export const OturumContext = createContext<OturumDegeri | null>(null);

export function useOturum(): OturumDegeri {
  const deger = useContext(OturumContext);
  if (!deger) throw new Error('useOturum, OturumProvider içinde kullanılmalı');
  return deger;
}
