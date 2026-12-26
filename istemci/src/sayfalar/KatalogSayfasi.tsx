import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Alan } from '../bilesenler/Alan';
import { KitapKarti } from '../bilesenler/KitapKarti';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useYukle } from '../hooks/useYukle';
import type { Kitap } from '../tipler';

const BOYUT = 6;

export function KatalogSayfasi() {
  // Süzgeçler URL'de durur: sayfa yenilense ya da paylaşılsa da korunur
  const [parametreler, setParametreler] = useSearchParams();
  const kategori = parametreler.get('kategori') ?? '';
  const q = parametreler.get('q') ?? '';
  const sayfa = Math.max(1, Math.trunc(Number(parametreler.get('sayfa'))) || 1);

  // URLSearchParams "&" gibi karakterleri doğru kodlar
  const suzgec = new URLSearchParams();
  if (kategori) suzgec.set('kategori', kategori);
  if (q) suzgec.set('q', q);
  const sorgu = new URLSearchParams(suzgec);
  sorgu.set('sayfa', String(sayfa));
  sorgu.set('boyut', String(BOYUT));

  const kitaplar = useYukle<Kitap[]>(`/kitaplar?${sorgu}`);
  const sayi = useYukle<{ toplam: number }>(`/kitaplar/sayi?${suzgec}`);
  const sonSayfa = Math.max(1, Math.ceil((sayi.veri?.toplam ?? 0) / BOYUT));
  const kategoriler = useYukle<string[]>('/kitaplar/kategoriler');

  function suz(yeni: { kategori?: string; q?: string; sayfa?: number }) {
    const sonraki = { kategori, q, sayfa: 1, ...yeni };
    const p = new URLSearchParams();
    if (sonraki.kategori) p.set('kategori', sonraki.kategori);
    if (sonraki.q) p.set('q', sonraki.q);
    if (sonraki.sayfa > 1) p.set('sayfa', String(sonraki.sayfa));
    setParametreler(p);
  }

  return (
    <>
      <h1>Katalog</h1>
      <div className="suzgec">
        {/* key: URL değişince (geri tuşu gibi) kutu da güncellenir */}
        <AramaFormu key={q} ilkDeger={q} ara={(metin) => suz({ q: metin })} />
        <label className="alan">
          <span>Kategori</span>
          <select value={kategori} onChange={(e) => suz({ kategori: e.target.value })}>
            <option value="">Tümü</option>
            {kategoriler.veri?.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>

      {kitaplar.veri === null ? (
        <YuklemeDurumu {...kitaplar} />
      ) : (
        <>
          {kitaplar.veri.length === 0 ? (
            <p className="bos">Bu ölçütlere uyan kitap bulunamadı.</p>
          ) : (
            <div className="izgara">
              {kitaplar.veri.map((k) => (
                <KitapKarti key={k.id} kitap={k} />
              ))}
            </div>
          )}
          <nav className="sayfalar" aria-label="Sayfalar">
            <button type="button" disabled={sayfa === 1} onClick={() => suz({ sayfa: sayfa - 1 })}>
              Önceki
            </button>
            <span>
              Sayfa {sayfa}
              {sayi.veri && ` / ${sonSayfa}`}
            </span>
            <button
              type="button"
              disabled={sayfa >= sonSayfa}
              onClick={() => suz({ sayfa: sayfa + 1 })}
            >
              Sonraki
            </button>
          </nav>
        </>
      )}
    </>
  );
}

function AramaFormu({ ilkDeger, ara }: { ilkDeger: string; ara: (q: string) => void }) {
  const [metin, setMetin] = useState(ilkDeger);
  function gonder(e: FormEvent) {
    e.preventDefault();
    ara(metin.trim());
  }
  return (
    <form role="search" className="arama" onSubmit={gonder}>
      <Alan etiket="Başlık ya da yazar" type="search" value={metin} degistir={setMetin} maxLength={100} />
      <button>Ara</button>
    </form>
  );
}
