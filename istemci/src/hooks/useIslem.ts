import { useState } from 'react';

export interface Bildirim {
  tur: 'basari' | 'hata';
  metin: string;
}

/** Düğme ve formların ortak akışı: çalıştır, beklet, sonucu bildir. */
export function useIslem() {
  const [bildirim, setBildirim] = useState<Bildirim | null>(null);
  const [mesgul, setMesgul] = useState(false);

  async function calistir(islem: () => Promise<string>): Promise<boolean> {
    setMesgul(true);
    setBildirim(null);
    try {
      setBildirim({ tur: 'basari', metin: await islem() });
      return true;
    } catch (hata) {
      const metin = hata instanceof Error ? hata.message : 'Bilinmeyen hata';
      setBildirim({ tur: 'hata', metin });
      return false;
    } finally {
      setMesgul(false);
    }
  }
  return { bildirim, mesgul, calistir };
}
