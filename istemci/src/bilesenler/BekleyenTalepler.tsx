import { useApi } from '../hooks/useApi';
import { tarihBicimle } from '../tarih';
import type { Odunc, Talep } from '../tipler';
import { KitapKapagi } from './KitapKapagi';

interface BekleyenTaleplerProps {
  talepler: Talep[];
  mesgul: boolean;
  calistir: (islem: () => Promise<string>) => Promise<boolean>;
  yenile: () => void;
}

/** Kütüphanecinin karar vereceği ödünç talepleri. */
export function BekleyenTalepler({ talepler, mesgul, calistir, yenile }: BekleyenTaleplerProps) {
  const api = useApi();

  async function onayla(talep: Talep) {
    await calistir(async () => {
      const odunc = await api<Odunc>(`/talepler/${talep.id}/onayla`, { metot: 'POST' });
      return `"${odunc.kitapBaslik}" (${odunc.barkod}), ${odunc.kullaniciAdi} adlı üyeye verildi. Son iade: ${tarihBicimle(odunc.sonIadeTarihi)}`;
    });
    yenile(); // hata olsa da: talep bu arada sonuçlanmış olabilir
  }

  async function reddet(talep: Talep) {
    await calistir(async () => {
      await api(`/talepler/${talep.id}/reddet`, { metot: 'POST' });
      return `${talep.kullaniciAdi} adlı üyenin talebi reddedildi.`;
    });
    yenile();
  }

  if (talepler.length === 0) return <p className="bos">Bekleyen ödünç talebi yok.</p>;
  return (
    <div className="izgara">
      {talepler.map((t) => (
        <article key={t.id} className="odunc-karti">
          <KitapKapagi baslik={t.kitapBaslik} />
          <div>
            <h3>{t.kitapBaslik}</h3>
            <p>
              <strong>{t.kullaniciAdi}</strong> (no {t.kullaniciId}) istiyor
            </p>
            <p>{tarihBicimle(t.olusturmaZamani)}</p>
            <div className="dugmeler">
              <button type="button" disabled={mesgul} onClick={() => onayla(t)}>
                Onayla ve ver
              </button>
              <button type="button" className="tehlike" disabled={mesgul} onClick={() => reddet(t)}>
                Reddet
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
