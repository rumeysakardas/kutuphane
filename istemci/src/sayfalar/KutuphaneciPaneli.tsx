import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Alan } from '../bilesenler/Alan';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { OduncTablosu } from '../bilesenler/OduncTablosu';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import { tarihBicimle } from '../tarih';
import type { Nusha, Odunc } from '../tipler';

export function KutuphaneciPaneli() {
  const api = useApi();
  // Her formun sonucu kendi altında görünür
  const verme = useIslem();
  const iade = useIslem();
  const [yalnizGecikmis, setYalnizGecikmis] = useState(true);
  // Kitap sayfasındaki bağlantılar barkodu adreste taşır
  const [parametreler] = useSearchParams();
  const [odunc, setOdunc] = useState({ barkod: parametreler.get('barkod') ?? '', uyeNo: '' });
  const [iadeBarkodu, setIadeBarkodu] = useState(parametreler.get('iade') ?? '');
  const gecikenler = useYukle<Odunc[]>('/oduncler?gecikmis=true&boyut=100');
  const aktifler = useYukle<Odunc[]>('/oduncler?aktif=true&boyut=100');
  const liste = yalnizGecikmis ? gecikenler : aktifler;

  function hepsiniYenile() {
    gecikenler.yenile();
    aktifler.yenile();
  }

  async function oduncVer(e: FormEvent) {
    e.preventDefault();
    const tamam = await verme.calistir(async () => {
      // API nüsha kimliği ister; kütüphaneci ise barkodu bilir
      const [nusha] = await api<Nusha[]>(
        `/nushalar?${new URLSearchParams({ barkod: odunc.barkod.trim() })}`,
      );
      if (!nusha) throw new Error('Bu barkodla bir nüsha yok');
      const yeni = await api<Odunc>('/oduncler', {
        metot: 'POST',
        govde: { nushaId: nusha.id, kullaniciId: Number(odunc.uyeNo) },
      });
      return `"${yeni.kitapBaslik}", ${yeni.kullaniciAdi} adlı üyeye verildi. Son iade: ${tarihBicimle(yeni.sonIadeTarihi)}`;
    });
    if (tamam) {
      setOdunc({ barkod: '', uyeNo: '' });
      hepsiniYenile();
    }
  }

  async function iadeAl(bul: () => Promise<Odunc>) {
    const tamam = await iade.calistir(async () => {
      const kayit = await bul();
      await api(`/oduncler/${kayit.id}/iade`, { metot: 'POST' });
      return `"${kayit.kitapBaslik}" (${kayit.barkod}) iade alındı.`;
    });
    if (tamam) hepsiniYenile();
    return tamam;
  }

  async function barkodlaIade(e: FormEvent) {
    e.preventDefault();
    const tamam = await iadeAl(async () => {
      const sorgu = new URLSearchParams({ aktif: 'true', barkod: iadeBarkodu.trim() });
      const [kayit] = await api<Odunc[]>(`/oduncler?${sorgu}`);
      if (!kayit) throw new Error('Bu barkod şu an ödünçte değil');
      return kayit;
    });
    if (tamam) setIadeBarkodu('');
  }

  return (
    <>
      <div className="sayfa-basi">
        <h1>Ödünç ve iade</h1>
        <p>Barkodu okutun ya da yazın. Ödünç süresi 14 gün, üye başına en çok 3 kitap.</p>
      </div>

      <div className="izgara banko">
        <section className="kart">
          <h2>Ödünç ver</h2>
          <form className="form" onSubmit={oduncVer}>
            <Alan
              etiket="Üye numarası"
              type="number"
              min={1}
              value={odunc.uyeNo}
              degistir={(uyeNo) => setOdunc((o) => ({ ...o, uyeNo }))}
              required
            />
            <Alan
              etiket="Nüsha barkodu"
              value={odunc.barkod}
              degistir={(barkod) => setOdunc((o) => ({ ...o, barkod }))}
              required
            />
            <button disabled={verme.mesgul}>Ödünç ver</button>
          </form>
          <BildirimKutusu bildirim={verme.bildirim} />
        </section>
        <section className="kart">
          <h2>İade al</h2>
          <form className="form" onSubmit={barkodlaIade}>
            <Alan etiket="İade edilen barkod" value={iadeBarkodu} degistir={setIadeBarkodu} required />
            <button disabled={iade.mesgul}>İade al</button>
          </form>
          <BildirimKutusu bildirim={iade.bildirim} />
        </section>
      </div>

      <section>
        <div className="etiketler" role="group" aria-label="Ödünç listesi">
          <button type="button" aria-pressed={yalnizGecikmis} onClick={() => setYalnizGecikmis(true)}>
            Gecikenler{gecikenler.veri && ` (${gecikenler.veri.length})`}
          </button>
          <button type="button" aria-pressed={!yalnizGecikmis} onClick={() => setYalnizGecikmis(false)}>
            Tüm ödünçtekiler{aktifler.veri && ` (${aktifler.veri.length})`}
          </button>
        </div>
        {liste.veri === null ? (
          <YuklemeDurumu {...liste} />
        ) : liste.veri.length === 0 ? (
          <p className="bos">{yalnizGecikmis ? 'Gecikmiş ödünç yok.' : 'Aktif ödünç yok.'}</p>
        ) : (
          <OduncTablosu
            baslik={yalnizGecikmis ? 'Gecikmiş ödünçler' : 'Aktif ödünçler'}
            oduncler={liste.veri}
            uyeGoster
            islem={(o) => (
              <button type="button" className="ikincil" disabled={iade.mesgul} onClick={() => iadeAl(async () => o)}>
                İade al
              </button>
            )}
          />
        )}
      </section>

    </>
  );
}
