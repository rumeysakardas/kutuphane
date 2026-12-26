import { useCallback } from 'react';
import { ApiHatasi, istekGonder } from '../api/istemci';
import { useOturum } from '../context/oturum';

/** Oturumun token'ını ekleyen istek fonksiyonu; 401 gelirse oturumu kapatır. */
export function useApi() {
  const { token, cikisYap } = useOturum();
  return useCallback(
    async <T,>(
      yol: string,
      secenekler: Omit<NonNullable<Parameters<typeof istekGonder>[1]>, 'token'> = {},
    ): Promise<T> => {
      try {
        return await istekGonder<T>(yol, { ...secenekler, token });
      } catch (hata) {
        if (token && hata instanceof ApiHatasi && hata.status === 401) cikisYap();
        throw hata;
      }
    },
    [token, cikisYap],
  );
}
