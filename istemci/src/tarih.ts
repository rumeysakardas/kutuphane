import type { Odunc } from './tipler';

export function tarihBicimle(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR');
}

export function gecikmisMi(odunc: Odunc): boolean {
  return odunc.durum === 'aktif' && new Date(odunc.sonIadeTarihi) < new Date();
}

/** Son iade gününe kalan takvim günü; geçtiyse eksi. */
export function kalanGun(odunc: Odunc): number {
  const gunBasi = (tarih: Date) => new Date(tarih).setHours(0, 0, 0, 0);
  const fark = gunBasi(new Date(odunc.sonIadeTarihi)) - gunBasi(new Date());
  return Math.round(fark / 86_400_000);
}

/** Ödünç süresinin geçen kısmı, 0-100. */
export function gecenYuzde(odunc: Odunc): number {
  const alis = new Date(odunc.alisTarihi).getTime();
  const son = new Date(odunc.sonIadeTarihi).getTime();
  return Math.min(100, ((Date.now() - alis) / (son - alis)) * 100);
}
