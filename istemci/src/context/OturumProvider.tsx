import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { istekGonder } from '../api/istemci';
import type { Kullanici, Rol } from '../tipler';
import { OturumContext } from './oturum';

const ANAHTAR = 'kutuphane-oturum';

interface KayitliOturum {
  token: string;
  kullanici: Kullanici;
}

function kayitliOturumuOku(): KayitliOturum | null {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR) ?? 'null') as KayitliOturum | null;
  } catch {
    return null;
  }
}

export function OturumProvider({ children }: { children: ReactNode }) {
  // Fonksiyon parantezsiz verilir: localStorage yalnız ilk render'da okunur
  const [oturum, setOturum] = useState<KayitliOturum | null>(kayitliOturumuOku);

  const girisYap = useCallback(async (kullaniciAdi: string, sifre: string, beklenenRol?: Rol) => {
    const { access_token: token } = await istekGonder<{ access_token: string }>(
      '/auth/token',
      {
        metot: 'POST',
        govde: new URLSearchParams({ username: kullaniciAdi, password: sifre }),
      },
    );
    const kullanici = await istekGonder<Kullanici>('/auth/ben', { token });
    // Yalnız kullanıcıyı yönlendirmek içindir; asıl rol denetimi sunucudadır
    if (beklenenRol && kullanici.rol !== beklenenRol) {
      throw new Error(
        kullanici.rol === 'uye'
          ? 'Bu bir üye hesabı. Yukarıdan “Üye” seçip yeniden deneyin.'
          : 'Bu bir kütüphaneci hesabı. Yukarıdan “Kütüphaneci” seçip yeniden deneyin.',
      );
    }
    localStorage.setItem(ANAHTAR, JSON.stringify({ token, kullanici }));
    setOturum({ token, kullanici });
  }, []);

  const cikisYap = useCallback(() => {
    localStorage.removeItem(ANAHTAR);
    setOturum(null);
  }, []);

  const deger = useMemo(
    () => ({
      kullanici: oturum?.kullanici ?? null,
      token: oturum?.token ?? null,
      girisYap,
      cikisYap,
    }),
    [oturum, girisYap, cikisYap],
  );
  return <OturumContext value={deger}>{children}</OturumContext>;
}
