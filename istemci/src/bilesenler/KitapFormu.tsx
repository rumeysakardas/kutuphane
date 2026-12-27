import { useState, type FormEvent } from 'react';
import { useYukle } from '../hooks/useYukle';
import type { KitapGirdi, Sinif, WebKitap } from '../tipler';
import { Alan } from './Alan';

interface KitapFormuProps {
  baslangic?: KitapGirdi;
  /** Web'den gelen bilgiler; eksik alanlar boş kalır. */
  oneri?: WebKitap | null;
  nushaSor?: boolean;
  mesgul: boolean;
  dugme: string;
  gonder: (kitap: KitapGirdi, nushaSayisi: number) => Promise<boolean>;
}

export function KitapFormu({ baslangic, oneri, nushaSor, mesgul, dugme, gonder }: KitapFormuProps) {
  const siniflar = useYukle<Sinif[]>('/siniflar');
  const ilk = baslangic ?? oneri;
  // Sayılar metin olarak tutulur; yazarken alanın boş kalabilmesi için
  const [form, setForm] = useState({
    baslik: ilk?.baslik ?? '',
    yazar: ilk?.yazar ?? '',
    isbn: ilk?.isbn ?? '',
    yayinYili: String(ilk?.yayinYili ?? ''),
    kategori: baslangic?.kategori ?? '',
  });
  const [nushaSayisi, setNushaSayisi] = useState('1');
  const degistir = (alan: keyof typeof form) => (deger: string) =>
    setForm((onceki) => ({ ...onceki, [alan]: deger }));

  // Eski kayıtta listede olmayan bir konu varsa o da seçenek olarak kalır
  const konular = siniflar.veri ?? [];
  const eskiKonu = form.kategori && !konular.some((s) => s.kategori === form.kategori);

  function kaydet(e: FormEvent) {
    e.preventDefault();
    void gonder({ ...form, yayinYili: Number(form.yayinYili) }, Number(nushaSayisi));
  }

  return (
    <form className="form kayit-formu" onSubmit={kaydet}>
      <Alan etiket="Başlık" value={form.baslik} degistir={degistir('baslik')} required maxLength={200} />
      <Alan etiket="Yazar" value={form.yazar} degistir={degistir('yazar')} required maxLength={120} />
      <Alan
        etiket="ISBN (13 rakam)"
        value={form.isbn}
        degistir={degistir('isbn')}
        required
        pattern="[0-9]{13}"
        title="13 rakam, tiresiz"
        inputMode="numeric"
      />
      <Alan
        etiket="Yayın yılı"
        type="number"
        min={1000}
        max={2100}
        value={form.yayinYili}
        degistir={degistir('yayinYili')}
        required
      />
      <label className="alan">
        <span>Konu (Dewey numarası)</span>
        <select value={form.kategori} onChange={(e) => degistir('kategori')(e.target.value)} required>
          <option value="">Seçin</option>
          {eskiKonu && <option>{form.kategori}</option>}
          {konular.map((s) => (
            <option key={s.kategori} value={s.kategori}>
              {s.dewey} {s.kategori}
            </option>
          ))}
        </select>
      </label>
      {nushaSor && (
        <Alan
          etiket="Nüsha sayısı"
          type="number"
          min={0}
          max={20}
          value={nushaSayisi}
          degistir={setNushaSayisi}
          required
        />
      )}
      <button disabled={mesgul}>{mesgul ? 'Kaydediliyor…' : dugme}</button>
    </form>
  );
}
