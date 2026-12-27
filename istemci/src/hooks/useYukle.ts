import { useCallback, useEffect, useState } from 'react';
import { useApi } from './useApi';

interface Sonuc<T> {
  yol: string;
  veri: T | null;
  hata: string | null;
}

/** Verilen yoldan veri çeker; yol değişince yeniden çeker, eski isteği iptal eder. null ise istek atmaz. */
export function useYukle<T>(yol: string | null) {
  const api = useApi();
  const [sonuc, setSonuc] = useState<Sonuc<T> | null>(null);
  const [sayac, setSayac] = useState(0);

  useEffect(() => {
    if (yol === null) return;
    const denetleyici = new AbortController();
    api<T>(yol, { signal: denetleyici.signal })
      .then((veri) => {
        if (!denetleyici.signal.aborted) setSonuc({ yol, veri, hata: null });
      })
      .catch((hata: unknown) => {
        if (denetleyici.signal.aborted) return;
        const mesaj = hata instanceof Error ? hata.message : 'Bilinmeyen hata';
        setSonuc({ yol, veri: null, hata: mesaj });
      });
    return () => denetleyici.abort();
  }, [api, yol, sayac]);

  const yenile = useCallback(() => setSayac((s) => s + 1), []);
  // Sonuç başka bir yola aitse hâlâ yükleniyor demektir
  const guncel = sonuc?.yol === yol ? sonuc : null;
  return {
    veri: guncel?.veri ?? null,
    hata: guncel?.hata ?? null,
    yukleniyor: guncel === null,
    yenile,
  };
}
