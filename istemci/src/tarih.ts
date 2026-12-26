import type { Odunc } from './tipler';

export function tarihBicimle(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR');
}

export function gecikmisMi(odunc: Odunc): boolean {
  return odunc.durum === 'aktif' && new Date(odunc.sonIadeTarihi) < new Date();
}
