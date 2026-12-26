import { useState, type FormEvent } from 'react';
import type { KitapGirdi } from '../tipler';
import { Alan } from './Alan';

interface KitapFormuProps {
  baslangic?: KitapGirdi;
  mesgul: boolean;
  dugme: string;
  /** true dönerse form başlangıç değerlerine sıfırlanır. */
  gonder: (kitap: KitapGirdi) => Promise<boolean>;
}

const BOS = { baslik: '', yazar: '', isbn: '', yayinYili: '', kategori: '' };

export function KitapFormu({ baslangic, mesgul, dugme, gonder }: KitapFormuProps) {
  // Yıl metin olarak tutulur; yazarken alanın boş kalabilmesi için
  const ilk = baslangic
    ? {
        baslik: baslangic.baslik,
        yazar: baslangic.yazar,
        isbn: baslangic.isbn,
        yayinYili: String(baslangic.yayinYili),
        kategori: baslangic.kategori,
      }
    : BOS;
  const [form, setForm] = useState(ilk);
  const degistir = (alan: keyof typeof BOS) => (deger: string) =>
    setForm((onceki) => ({ ...onceki, [alan]: deger }));

  async function kaydet(e: FormEvent) {
    e.preventDefault();
    const tamam = await gonder({ ...form, yayinYili: Number(form.yayinYili) });
    if (tamam && !baslangic) setForm(BOS);
  }

  return (
    <form className="form" onSubmit={kaydet}>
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
      <Alan etiket="Kategori" value={form.kategori} degistir={degistir('kategori')} required maxLength={60} />
      <button disabled={mesgul}>{dugme}</button>
    </form>
  );
}
