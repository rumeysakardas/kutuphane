import { useCallback, useEffect, useState } from 'react';
import { wsAdresi } from '../api/istemci';
import { useOturum } from '../context/oturum';

export interface CanliBildirim {
  tur: 'baglandi' | 'rezervasyon_hazir';
  kitapId: number;
  kitapBaslik: string;
}

const YENIDEN_DENEME = 5000;
const YETKISIZ = 1008;

/** Üyenin açık sekmesine, sırası gelen rezervasyon anında düşer. */
export function useCanliBildirim() {
  const { kullanici, token } = useOturum();
  const [bildirim, setBildirim] = useState<CanliBildirim | null>(null);
  const uyeTokeni = kullanici?.rol === 'uye' ? token : null;

  useEffect(() => {
    if (!uyeTokeni) return;
    let ws: WebSocket;
    let zamanlayici: ReturnType<typeof setTimeout> | undefined;
    let kapandi = false;

    function baglan(tokenMetni: string) {
      ws = new WebSocket(wsAdresi());
      ws.onopen = () => ws.send(tokenMetni);
      ws.onmessage = (olay: MessageEvent<string>) => {
        const mesaj = JSON.parse(olay.data) as CanliBildirim;
        if (mesaj.tur === 'rezervasyon_hazir') setBildirim(mesaj);
      };
      ws.onclose = (olay) => {
        // Sunucu yeniden başlarsa bağlantı kendiliğinden kurulur
        if (!kapandi && olay.code !== YETKISIZ) {
          zamanlayici = setTimeout(() => baglan(tokenMetni), YENIDEN_DENEME);
        }
      };
    }
    baglan(uyeTokeni);
    return () => {
      kapandi = true;
      clearTimeout(zamanlayici);
      ws.close();
      setBildirim(null);
    };
  }, [uyeTokeni]);

  const kapat = useCallback(() => setBildirim(null), []);
  return { bildirim, kapat };
}
