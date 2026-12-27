import { useState, type FormEvent, type ReactNode } from 'react';
import { webKapagi } from '../api/istemci';
import { useApi } from '../hooks/useApi';
import type { WebKitap } from '../tipler';
import { Alan } from './Alan';

interface WebAramaProps {
  ilkMetin?: string;
  dugme: string;
  sec: (kitap: WebKitap) => void;
  /** false dönen sonuç seçilemez (ör. kapağı yok). */
  uygun?: (kitap: WebKitap) => boolean;
  ipucu?: ReactNode;
}

/** Open Library'de arar, sonuçları kapaklarıyla listeler. */
export function WebArama({ ilkMetin = '', dugme, sec, uygun = () => true, ipucu }: WebAramaProps) {
  const api = useApi();
  const [metin, setMetin] = useState(ilkMetin);
  const [sonuclar, setSonuclar] = useState<WebKitap[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [mesgul, setMesgul] = useState(false);

  async function ara(e: FormEvent) {
    e.preventDefault();
    setMesgul(true);
    setHata(null);
    try {
      setSonuclar(await api<WebKitap[]>(`/web-katalog?${new URLSearchParams({ q: metin.trim() })}`));
    } catch (yakalanan) {
      setSonuclar(null);
      setHata(yakalanan instanceof Error ? yakalanan.message : 'Bilinmeyen hata');
    } finally {
      setMesgul(false);
    }
  }

  const liste = sonuclar?.filter(uygun);
  return (
    <div className="web-arama">
      <form role="search" className="arama" onSubmit={ara}>
        <Alan
          etiket="ISBN, kitap adı ya da yazar"
          type="search"
          value={metin}
          degistir={setMetin}
          minLength={3}
          maxLength={100}
          required
        />
        <button disabled={mesgul}>{mesgul ? 'Aranıyor…' : 'Web’de ara'}</button>
      </form>
      {ipucu && <p className="ipucu">{ipucu}</p>}
      {hata && (
        <p className="bildirim hata" role="alert">
          {hata}
        </p>
      )}
      {liste?.length === 0 && <p className="bos">Sonuç bulunamadı. Bilgileri elle girebilirsiniz.</p>}
      {!!liste?.length && (
        <ul className="web-sonuclar">
          {liste.map((k, i) => (
            <li key={`${k.isbn}-${k.kapakNo}-${i}`}>
              {k.kapakNo ? (
                <img src={webKapagi(k.kapakNo, 'M')} alt="" loading="lazy" />
              ) : (
                <span className="kapaksiz">Kapak yok</span>
              )}
              <div>
                <strong>{k.baslik}</strong>
                <span>{k.yazar}</span>
                <small>{[k.yayinYili, k.isbn && `ISBN ${k.isbn}`].filter(Boolean).join(', ')}</small>
              </div>
              <button type="button" className="ikincil" aria-label={`${dugme}: ${k.baslik}`} onClick={() => sec(k)}>
                {dugme}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
