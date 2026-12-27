import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Alan } from '../bilesenler/Alan';
import { BekleyenTalepler } from '../bilesenler/BekleyenTalepler';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KitapFormu } from '../bilesenler/KitapFormu';
import { OduncTablosu } from '../bilesenler/OduncTablosu';
import { Sayilar } from '../bilesenler/Sayilar';
import { YuklemeDurumu } from '../bilesenler/YuklemeDurumu';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import { useYukle } from '../hooks/useYukle';
import { tarihBicimle } from '../tarih';
import type { Kitap, Nusha, Odunc, Talep } from '../tipler';

export function KutuphaneciPaneli() {
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const [yalnizGecikmis, setYalnizGecikmis] = useState(true);
  // Kitap sayfasındaki "Ödünç ver" bağlantısı barkodu adreste taşır
  const [parametreler] = useSearchParams();
  const [odunc, setOdunc] = useState({ barkod: parametreler.get('barkod') ?? '', uyeNo: '' });
  const [iadeBarkodu, setIadeBarkodu] = useState('');
  const talepler = useYukle<Talep[]>('/talepler');
  const gecikenler = useYukle<Odunc[]>('/oduncler?gecikmis=true&boyut=100');
  const aktifler = useYukle<Odunc[]>('/oduncler?aktif=true&boyut=100');
  const liste = yalnizGecikmis ? gecikenler : aktifler;

  function hepsiniYenile() {
    talepler.yenile();
    gecikenler.yenile();
    aktifler.yenile();
  }

  async function oduncVer(e: FormEvent) {
    e.preventDefault();
    const tamam = await calistir(async () => {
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
    const tamam = await calistir(async () => {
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
      <div className="bant sade">
        <h1>Ödünç ve iade</h1>
        <p>Talepleri onaylayın, barkodla ödünç verin, iade alın</p>
      </div>
      {talepler.veri && gecikenler.veri && aktifler.veri && (
        <Sayilar
          kalemler={[
            { ad: 'Bekleyen talep', sayi: talepler.veri.length },
            { ad: 'Ödünçteki kitap', sayi: aktifler.veri.length },
            { ad: 'Geciken', sayi: gecikenler.veri.length, uyari: true },
          ]}
        />
      )}
      <BildirimKutusu bildirim={bildirim} />

      <section>
        <h2>Ödünç talepleri</h2>
        {talepler.veri === null ? (
          <YuklemeDurumu {...talepler} />
        ) : (
          <BekleyenTalepler talepler={talepler.veri} mesgul={mesgul} calistir={calistir} yenile={hepsiniYenile} />
        )}
      </section>

      <div className="izgara">
        <section className="kart">
          <h2>Ödünç ver</h2>
          <form className="form" onSubmit={oduncVer}>
            <Alan
              etiket="Nüsha barkodu"
              value={odunc.barkod}
              degistir={(barkod) => setOdunc((o) => ({ ...o, barkod }))}
              required
            />
            <Alan
              etiket="Üye numarası"
              type="number"
              min={1}
              value={odunc.uyeNo}
              degistir={(uyeNo) => setOdunc((o) => ({ ...o, uyeNo }))}
              required
            />
            <button disabled={mesgul}>Ödünç ver</button>
          </form>
        </section>
        <section className="kart">
          <h2>İade al</h2>
          <form className="form" onSubmit={barkodlaIade}>
            <Alan etiket="İade edilen barkod" value={iadeBarkodu} degistir={setIadeBarkodu} required />
            <button disabled={mesgul}>İade al</button>
          </form>
        </section>
      </div>

      <section>
        <div className="etiketler" role="group" aria-label="Ödünç listesi">
          <button type="button" aria-pressed={yalnizGecikmis} onClick={() => setYalnizGecikmis(true)}>
            Gecikenler
          </button>
          <button type="button" aria-pressed={!yalnizGecikmis} onClick={() => setYalnizGecikmis(false)}>
            Tüm ödünçtekiler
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
              <button type="button" className="ikincil" disabled={mesgul} onClick={() => iadeAl(async () => o)}>
                İade al
              </button>
            )}
          />
        )}
      </section>

      <details>
        <summary>Yeni kitap ekle</summary>
        <KitapFormu
          mesgul={mesgul}
          dugme="Kitabı ekle"
          gonder={(veri) =>
            calistir(async () => {
              const kitap = await api<Kitap>('/kitaplar', { metot: 'POST', govde: veri });
              return `"${kitap.baslik}" eklendi. Nüshalarını kitap sayfasından ekleyebilirsiniz.`;
            })
          }
        />
      </details>
    </>
  );
}
