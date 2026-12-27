import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import type { KitapDetay, Nusha } from '../tipler';
import { BildirimKutusu } from './BildirimKutusu';
import { KitapFormu } from './KitapFormu';
import { NushaTablosu } from './NushaTablosu';
import { WebArama } from './WebArama';

interface KitapYonetimiProps {
  kitap: KitapDetay;
  yenile: () => void;
}

/** Kitap sayfasının kütüphaneciye görünen bölümü: araç çubuğu, nüshalar, kayıt formu. */
export function KitapYonetimi({ kitap, yenile }: KitapYonetimiProps) {
  const api = useApi();
  const git = useNavigate();
  const { bildirim, mesgul, calistir } = useIslem();
  const [acik, setAcik] = useState<'duzenle' | 'kapak' | null>(null);
  const yol = `/kitaplar/${kitap.id}`;

  async function yap(islem: () => Promise<string>) {
    const tamam = await calistir(islem);
    if (tamam) yenile();
    return tamam;
  }

  const nushaEkle = () =>
    yap(async () => {
      const nusha = await api<Nusha>(`${yol}/nushalar`, { metot: 'POST', govde: {} });
      return `Nüsha eklendi, barkodu ${nusha.barkod}.`;
    });

  const durumDegistir = (nusha: Nusha) =>
    yap(async () => {
      const durum = nusha.durum === 'kayip' ? 'rafta' : 'kayip';
      await api(`/nushalar/${nusha.id}`, { metot: 'PATCH', govde: { durum } });
      return `${nusha.barkod} ${durum === 'kayip' ? 'kayıp işaretlendi' : 'rafa kondu'}.`;
    });

  function nushaSil(nusha: Nusha) {
    if (!window.confirm(`${nusha.barkod} ve ödünç geçmişi silinsin mi?`)) return;
    void yap(async () => {
      await api(`/nushalar/${nusha.id}`, { metot: 'DELETE' });
      return `${nusha.barkod} silindi.`;
    });
  }

  async function kitapSil() {
    if (!window.confirm(`"${kitap.baslik}" ve tüm nüshaları silinsin mi?`)) return;
    const tamam = await calistir(async () => {
      await api(yol, { metot: 'DELETE' });
      return 'Kitap silindi.';
    });
    if (tamam) git('/');
  }

  async function kapakSec(kapakNo: number | null) {
    const tamam = await yap(async () => {
      if (kapakNo === null) await api(`${yol}/kapak`, { metot: 'DELETE' });
      else await api(`${yol}/kapak`, { metot: 'PUT', govde: { kapakNo } });
      return 'Kapak değiştirildi.';
    });
    if (tamam) setAcik(null);
  }

  return (
    <section aria-label="Kitap yönetimi">
      <div className="arac-cubugu">
        <button type="button" disabled={mesgul} onClick={nushaEkle}>
          Nüsha ekle
        </button>
        <button
          type="button"
          className="ikincil"
          aria-expanded={acik === 'duzenle'}
          onClick={() => setAcik(acik === 'duzenle' ? null : 'duzenle')}
        >
          Kaydı düzenle
        </button>
        <button
          type="button"
          className="ikincil"
          aria-expanded={acik === 'kapak'}
          onClick={() => setAcik(acik === 'kapak' ? null : 'kapak')}
        >
          Kapağı değiştir
        </button>
        <button type="button" className="tehlike sona" disabled={mesgul} onClick={kitapSil}>
          Kitabı sil
        </button>
      </div>
      <BildirimKutusu bildirim={bildirim} />

      {acik === 'duzenle' && (
        <div className="kart">
          <h2>Kaydı düzenle</h2>
          <KitapFormu
            baslangic={kitap}
            mesgul={mesgul}
            dugme="Değişiklikleri kaydet"
            gonder={async (veri) => {
              const tamam = await yap(async () => {
                await api(yol, { metot: 'PUT', govde: veri });
                return 'Kitap güncellendi.';
              });
              if (tamam) setAcik(null);
              return tamam;
            }}
          />
        </div>
      )}
      {acik === 'kapak' && (
        <div className="kart">
          <h2>Kapağı değiştir</h2>
          <WebArama
            ilkMetin={kitap.baslik}
            dugme="Bu kapağı kullan"
            uygun={(k) => k.kapakNo !== null}
            sec={(k) => void kapakSec(k.kapakNo)}
          />
          {kitap.kapakNo && (
            <button type="button" className="ikincil" disabled={mesgul} onClick={() => kapakSec(null)}>
              Çizim kapağa dön
            </button>
          )}
        </div>
      )}
      <NushaTablosu kitap={kitap} mesgul={mesgul} durumDegistir={durumDegistir} sil={nushaSil} />
    </section>
  );
}
