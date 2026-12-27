// Sunucunun döndürdüğü JSON'ların tipleri (app/modeller.py ile aynı alanlar).
export type Rol = 'uye' | 'kutuphaneci';

export interface Kullanici {
  id: number;
  kullaniciAdi: string;
  rol: Rol;
}

export interface KitapGirdi {
  baslik: string;
  yazar: string;
  isbn: string;
  yayinYili: number;
  kategori: string;
}

export interface Kitap extends KitapGirdi {
  id: number;
  raftakiSayisi: number;
}

export type NushaDurumu = 'rafta' | 'oduncte' | 'kayip';

export interface Nusha {
  id: number;
  kitapId: number;
  barkod: string;
  durum: NushaDurumu;
}

export interface KitapDetay extends Kitap {
  nushalar: Nusha[];
}

export interface Odunc {
  id: number;
  nushaId: number;
  kullaniciId: number;
  kullaniciAdi: string;
  kitapId: number;
  kitapBaslik: string;
  barkod: string;
  alisTarihi: string;
  sonIadeTarihi: string;
  iadeTarihi: string | null;
  durum: 'aktif' | 'iade_edildi';
  uzatildi: boolean;
}

export interface Rezervasyon {
  id: number;
  kitapId: number;
  kitapBaslik: string;
  olusturmaZamani: string;
  durum: 'bekliyor' | 'hazir' | 'iptal' | 'tamamlandi';
}

export interface Talep {
  id: number;
  kitapId: number;
  kitapBaslik: string;
  kullaniciId: number;
  kullaniciAdi: string;
  olusturmaZamani: string;
  durum: 'bekliyor' | 'onaylandi' | 'reddedildi' | 'iptal';
}
