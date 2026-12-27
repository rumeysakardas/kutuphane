import { Link, useSearchParams } from 'react-router';
import { AnaSayfaSeridi } from '../bilesenler/AnaSayfaSeridi';
import { AramaFormu } from '../bilesenler/AramaFormu';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
import { KitapKarti } from '../bilesenler/KitapKarti';
import { KitapSatiri } from '../bilesenler/KitapSatiri';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useSizdekiler } from '../hooks/useSizdekiler';
import { useYukle } from '../hooks/useYukle';
import type { Kitap } from '../tipler';

const BOYUT = 12;

// Raftaki seçki. Bağlantı arama yapar; kitap silinmişse boş sonuç görünür.
const VITRIN = [
  ['Kozmos', 'Carl Sagan'],
  ['Kürk Mantolu Madonna', 'Sabahattin Ali'],
  ['Küçük Prens', 'Antoine de Saint-Exupéry'],
  ['İnce Memed', 'Yaşar Kemal'],
  ['1984', 'George Orwell'],
];

export function KatalogSayfasi() {
  // Süzgeçler URL'de durur: sayfa yenilense ya da paylaşılsa da korunur
  const [parametreler, setParametreler] = useSearchParams();
  const kategori = parametreler.get('kategori') ?? '';
  const q = parametreler.get('q') ?? '';
  const rafta = parametreler.get('rafta') === '1';
  const liste = parametreler.get('gorunum') === 'liste';
  const sayfa = Math.max(1, Math.trunc(Number(parametreler.get('sayfa'))) || 1);

  // URLSearchParams "&" gibi karakterleri doğru kodlar
  const suzgec = new URLSearchParams();
  if (kategori) suzgec.set('kategori', kategori);
  if (q) suzgec.set('q', q);
  if (rafta) suzgec.set('rafta', 'true');
  const sorgu = new URLSearchParams(suzgec);
  sorgu.set('sayfa', String(sayfa));
  sorgu.set('boyut', String(BOYUT));

  const kitaplar = useYukle<Kitap[]>(`/kitaplar?${sorgu}`);
  const sizdekiler = useSizdekiler();
  const sayi = useYukle<{ toplam: number }>(`/kitaplar/sayi?${suzgec}`);
  const sonSayfa = Math.max(1, Math.ceil((sayi.veri?.toplam ?? 0) / BOYUT));
  const kategoriler = useYukle<string[]>('/kitaplar/kategoriler');

  function suz(yeni: { kategori?: string; q?: string; rafta?: boolean; liste?: boolean; sayfa?: number }) {
    const sonraki = { kategori, q, rafta, liste, sayfa: 1, ...yeni };
    const p = new URLSearchParams();
    if (sonraki.kategori) p.set('kategori', sonraki.kategori);
    if (sonraki.q) p.set('q', sonraki.q);
    if (sonraki.rafta) p.set('rafta', '1');
    if (sonraki.liste) p.set('gorunum', 'liste');
    if (sonraki.sayfa > 1) p.set('sayfa', String(sonraki.sayfa));
    setParametreler(p);
  }

  return (
    <>
      {q ? (
        <div className="bant dar">
          <AramaFormu key={q} ilkDeger={q} ara={(metin) => suz({ q: metin })} />
        </div>
      ) : (
        <>
          <div className="bant vitrin">
            <div className="vitrin-metin">
              <h1>Hangi kitabı arıyorsunuz?</h1>
              <AramaFormu ilkDeger="" ara={(metin) => suz({ q: metin })} />
              <p>Rafta olan kitabı hemen ödünç alın, rafta yoksa sıraya girin.</p>
            </div>
            <div className="raf">
              {VITRIN.map(([baslik, yazar]) => (
                <Link key={baslik} to={`/?${new URLSearchParams({ q: baslik })}`} aria-label={baslik}>
                  <KitapKapagi baslik={baslik} yazar={yazar} />
                </Link>
              ))}
            </div>
          </div>
          <AnaSayfaSeridi />
        </>
      )}

      <div className="katalog">
        <aside aria-label="Süzgeçler">
          <label className="onay">
            <input type="checkbox" checked={rafta} onChange={(e) => suz({ rafta: e.target.checked })} />
            Yalnız rafta olanlar
          </label>
          <h2>Konular</h2>
          <div className="konular" role="group" aria-label="Kategori">
            {['', ...(kategoriler.veri ?? [])].map((k) => (
              <button key={k} type="button" aria-pressed={k === kategori} onClick={() => suz({ kategori: k })}>
                {k || 'Tümü'}
              </button>
            ))}
          </div>
        </aside>
        <div>
          <div className="liste-ust">
            <h2>{q ? `“${q}” için sonuçlar` : kategori || 'Tüm kitaplar'}</h2>
            {sayi.veri && <p>{sayi.veri.toplam} kitap</p>}
            <div className="gorunum" role="group" aria-label="Görünüm">
              <button type="button" aria-pressed={!liste} onClick={() => suz({ liste: false, sayfa })}>
                Kapaklar
              </button>
              <button type="button" aria-pressed={liste} onClick={() => suz({ liste: true, sayfa })}>
                Liste
              </button>
            </div>
          </div>

      {kitaplar.veri === null ? (
        <YuklemeDurumu {...kitaplar} />
      ) : (
        <>
          {kitaplar.veri.length === 0 ? (
            <p className="bos">Bu ölçütlere uyan kitap bulunamadı.</p>
          ) : (
            <div className={liste ? 'kitap-listesi' : 'kitaplar'}>
              {kitaplar.veri.map((k) =>
                liste ? (
                  <KitapSatiri key={k.id} kitap={k} sizde={sizdekiler.has(k.id)} />
                ) : (
                  <KitapKarti key={k.id} kitap={k} sizde={sizdekiler.has(k.id)} />
                ),
              )}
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
        </div>
      </div>
    </>
  );
}
