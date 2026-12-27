import { useState } from 'react';
import { Link } from 'react-router';
import { webKapagi } from '../api/istemci';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KitapFormu } from '../bilesenler/KitapFormu';
import { KitapKapagi } from '../bilesenler/KitapKapagi';
import { WebArama } from '../bilesenler/WebArama';
import { useApi } from '../hooks/useApi';
import { useIslem } from '../hooks/useIslem';
import type { KitapDetay, KitapGirdi, WebKitap } from '../tipler';

export function KitapEklemeSayfasi() {
  const api = useApi();
  const { bildirim, mesgul, calistir } = useIslem();
  const [secilen, setSecilen] = useState<WebKitap | null>(null);
  // Her seçimde artar: form yeni başlangıç değerleriyle baştan kurulur
  const [formNo, setFormNo] = useState(0);
  const [eklenen, setEklenen] = useState<KitapDetay | null>(null);

  function sec(kitap: WebKitap | null) {
    setSecilen(kitap);
    setFormNo((n) => n + 1);
  }

  async function kaydet(veri: KitapGirdi, nushaSayisi: number) {
    const tamam = await calistir(async () => {
      const kitap = await api<KitapDetay>('/kitaplar', {
        metot: 'POST',
        govde: { ...veri, nushaSayisi, kapakNo: secilen?.kapakNo ?? null },
      });
      setEklenen(kitap);
      return secilen?.kapakNo && !kitap.kapakNo
        ? 'Kitap eklendi ancak kapak indirilemedi; çizim kapak kullanılıyor.'
        : 'Kitap kataloğa eklendi.';
    });
    if (tamam) window.scrollTo({ top: 0 });
    return tamam;
  }

  function yeniKayit() {
    setEklenen(null);
    sec(null);
  }

  return (
    <>
      <div className="sayfa-basi">
        <h1>Yeni kitap ekle</h1>
        <p>Kitabı web’de bulun, bilgileri denetleyin, kaydedin. Barkod ve yer numarası kendiliğinden verilir.</p>
      </div>
      {eklenen ? (
        <section className="kart eklendi">
          <KitapKapagi {...eklenen} kitapId={eklenen.id} />
          <div>
            <BildirimKutusu bildirim={bildirim} />
            <h2>{eklenen.baslik}</h2>
            <dl className="kunye-listesi">
              <div>
                <dt>Yer numarası</dt>
                <dd>{eklenen.yerNumarasi}</dd>
              </div>
              <div>
                <dt>Verilen barkodlar</dt>
                <dd>
                  {eklenen.nushalar.length === 0
                    ? 'Nüsha eklenmedi'
                    : eklenen.nushalar.map((n) => <code key={n.id}>{n.barkod}</code>)}
                </dd>
              </div>
            </dl>
            <p className="ipucu">Barkodu kitabın kapağına, yer numarasını sırtına yapıştırın.</p>
            <div className="dugmeler">
              <button type="button" onClick={yeniKayit}>
                Başka kitap ekle
              </button>
              <Link className="dugme ikincil" to={`/kitaplar/${eklenen.id}`}>
                Kitabın sayfasına git
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="kayit-duzeni">
          <section>
            <h2>Web’de bul</h2>
            <WebArama
              dugme="Seç"
              sec={sec}
              ipucu="ISBN kitabın arka kapağındaki barkodun altındadır. Kaynak: Open Library."
            />
          </section>
          <section className="kart">
            <h2>Kayıt bilgileri</h2>
            <div className="secilen">
              {secilen?.kapakNo ? (
                <img src={webKapagi(secilen.kapakNo, 'M')} alt="Seçilen kapak" />
              ) : (
                <span className="kapaksiz">Kapak</span>
              )}
              <p>
                {secilen
                  ? 'Bilgiler web’den geldi. Kaydetmeden önce elinizdeki kitapla karşılaştırın.'
                  : 'Soldan bir kitap seçin ya da bilgileri elle girin. Kapak seçilmezse çizim kapak kullanılır.'}
              </p>
            </div>
            <KitapFormu key={formNo} oneri={secilen} nushaSor mesgul={mesgul} dugme="Kitabı kaydet" gonder={kaydet} />
            <BildirimKutusu bildirim={bildirim} />
          </section>
        </div>
      )}
    </>
  );
}
