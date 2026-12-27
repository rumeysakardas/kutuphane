import { useState, type FormEvent } from 'react';
import { Alan } from './Alan';

export function AramaFormu({ ilkDeger, ara }: { ilkDeger: string; ara: (q: string) => void }) {
  const [metin, setMetin] = useState(ilkDeger);
  function gonder(e: FormEvent) {
    e.preventDefault();
    ara(metin.trim());
  }
  return (
    <form role="search" className="arama" onSubmit={gonder}>
      <Alan
        etiket="Başlık ya da yazar"
        placeholder="Kitap adı ya da yazar"
        type="search"
        value={metin}
        degistir={setMetin}
        maxLength={100}
      />
      <button>Ara</button>
    </form>
  );
}
