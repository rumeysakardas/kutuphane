import { GENEL_CIZIMLER, GENEL_RENKLER, TASARIMLAR, type KapakTasarimi } from './cizimler';

/** Metinden her zaman aynı çıkan bir sayı üretir. */
function ozet(metin: string): number {
  let sonuc = 7;
  for (const harf of metin) sonuc = (sonuc * 31 + harf.codePointAt(0)!) % 1_000_003;
  return sonuc;
}

/** Kapak yalnız başlığa bağlıdır; aynı kitap her sayfada aynı kapakla görünür. */
export function kapakSec(baslik: string): Omit<KapakTasarimi, 'anahtar'> {
  const ozel = TASARIMLAR.find((t) => t.anahtar.test(baslik));
  if (ozel) return ozel;
  const sayi = ozet(baslik);
  const [zemin, yazi, acik, koyu] = GENEL_RENKLER[sayi % GENEL_RENKLER.length];
  const ciz = GENEL_CIZIMLER[Math.floor(sayi / 5) % GENEL_CIZIMLER.length];
  return { zemin, yazi, cizim: ciz(acik, koyu) };
}
