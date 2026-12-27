import { useCallback, useEffect, useState } from 'react';

/** Saniye saniye geri sayar. kalan: null = sayım yok, 0 = süre doldu. */
export function useGeriSayim() {
  const [bitis, setBitis] = useState<number | null>(null);
  const [kalan, setKalan] = useState<number | null>(null);

  useEffect(() => {
    if (bitis === null) return;
    // Bitiş anına göre hesaplanır: sekme arka planda yavaşlasa da süre şaşmaz
    const zamanlayici = setInterval(() => {
      const saniye = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
      setKalan(saniye);
      if (saniye === 0) clearInterval(zamanlayici);
    }, 250);
    return () => clearInterval(zamanlayici);
  }, [bitis]);

  const baslat = useCallback((saniye: number) => {
    setBitis(Date.now() + saniye * 1000);
    setKalan(saniye);
  }, []);
  const sifirla = useCallback(() => {
    setBitis(null);
    setKalan(null);
  }, []);
  return { kalan, baslat, sifirla };
}
