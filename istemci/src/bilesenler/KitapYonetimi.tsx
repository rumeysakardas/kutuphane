import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import type { KitapDetay, Nusha } from '../tipler';
import { Alan } from './Alan';
import { BildirimKutusu } from './BildirimKutusu';
import { KitapFormu } from './KitapFormu';

interface KitapYonetimiProps {
  kitap: KitapDetay;
  yenile: () => void;
}

/** Kitap ayrıntısının yalnız kütüphaneciye görünen bölümü. */
export function KitapYonetimi({ kitap, yenile }: KitapYonetimiProps) {
  const api = useApi();
  const git = useNavigate();
  const { bildirim, mesgul, calistir } = useIslem();
  const [barkod, setBarkod] = useState('');

  async function nushaEkle(e: FormEvent) {
    e.preventDefault();
    const tamam = await calistir(async () => {
      await api(`/kitaplar/${kitap.id}/nushalar`, { metot: 'POST', govde: { barkod } });
      return `${barkod} barkodlu nüsha eklendi.`;
    });
    if (tamam) {
      setBarkod('');
      yenile();
    }
  }

  async function durumDegistir(nusha: Nusha) {
    const durum = nusha.durum === 'kayip' ? 'rafta' : 'kayip';
    const tamam = await calistir(async () => {
      await api(`/nushalar/${nusha.id}`, { metot: 'PATCH', govde: { durum } });
      return `${nusha.barkod} güncellendi.`;
    });
    if (tamam) yenile();
  }

  async function nushaSil(nusha: Nusha) {
    if (!window.confirm(`${nusha.barkod} ve ödünç geçmişi silinsin mi?`)) return;
    const tamam = await calistir(async () => {
      await api(`/nushalar/${nusha.id}`, { metot: 'DELETE' });
      return `${nusha.barkod} silindi.`;
    });
    if (tamam) yenile();
  }

  async function kitapSil() {
    if (!window.confirm(`"${kitap.baslik}" ve tüm nüshaları silinsin mi?`)) return;
    const tamam = await calistir(async () => {
      await api(`/kitaplar/${kitap.id}`, { metot: 'DELETE' });
      return 'Kitap silindi.';
    });
    if (tamam) git('/');
  }

  return (
    <section aria-labelledby="yonetim-baslik">
      <h2 id="yonetim-baslik">Kitabı yönet</h2>
      <BildirimKutusu bildirim={bildirim} />

      <ul className="islem-listesi">
        {kitap.nushalar
          .filter((n) => n.durum !== 'oduncte')
          .map((n) => (
            <li key={n.id}>
              <span>{n.barkod}</span>
              <button type="button" className="ikincil" disabled={mesgul} onClick={() => durumDegistir(n)}>
                {n.durum === 'kayip' ? 'Bulundu, rafa koy' : 'Kayıp işaretle'}
              </button>
              <button type="button" className="tehlike" disabled={mesgul} onClick={() => nushaSil(n)}>
                Nüshayı sil
              </button>
            </li>
          ))}
      </ul>

      <form className="form" onSubmit={nushaEkle}>
        <Alan etiket="Yeni nüsha barkodu" value={barkod} degistir={setBarkod} required maxLength={40} />
        <button disabled={mesgul}>Nüsha ekle</button>
      </form>

      <details>
        <summary>Kitap bilgilerini düzenle</summary>
        <KitapFormu
          baslangic={kitap}
          mesgul={mesgul}
          dugme="Değişiklikleri kaydet"
          gonder={async (veri) => {
            const tamam = await calistir(async () => {
              await api(`/kitaplar/${kitap.id}`, { metot: 'PUT', govde: veri });
              return 'Kitap güncellendi.';
            });
            if (tamam) yenile();
            return tamam;
          }}
        />
      </details>
      <button type="button" className="tehlike" disabled={mesgul} onClick={kitapSil}>
        Kitabı sil
      </button>
    </section>
  );
}
