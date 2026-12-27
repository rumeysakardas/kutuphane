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
  yerNumarasi: string;
  /** Web kapağının numarası; yoksa çizim kapak gösterilir. */
  kapakNo: number | null;
}

/** Open Library arama sonucu. */
export interface WebKitap {
  baslik: string;
  yazar: string;
  isbn: string | null;
  yayinYili: number | null;
  kapakNo: number | null;
}

export interface Sinif {
  kategori: string;
  dewey: string;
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
  kapakNo: number | null;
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
