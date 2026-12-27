import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { ApiHatasi } from '../api/istemci';
import { Alan } from '../bilesenler/Alan';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KapiDuzeni } from '../bilesenler/KapiDuzeni';
import { SifreAlani } from '../bilesenler/SifreAlani';
import { useOturum } from '../context/oturum';
import { useGeriSayim } from '../hooks/useGeriSayim';
import { useIslem } from '../hooks/useIslem';
import type { Rol } from '../tipler';

const ROLLER: [Rol, string][] = [
  ['uye', 'Üye'],
  ['kutuphaneci', 'Kütüphaneci'],
];

export function GirisSayfasi() {
  const { kullanici, girisYap } = useOturum();
  const { bildirim, mesgul, calistir } = useIslem();
  const { kalan, baslat, sifirla } = useGeriSayim();
  const konum = useLocation();
  const durum = konum.state as { nereden?: string; rol?: Rol } | null;
  const [rol, setRol] = useState<Rol>('uye');
  const [form, setForm] = useState({ kullaniciAdi: '', sifre: '' });

  if (kullanici) {
    // Girişten sonra istenen sayfaya dönülür; yoksa rolün kendi başlangıç sayfasına
    const baslangic = kullanici.rol === 'kutuphaneci' ? '/kutuphaneci' : '/';
    const uygun = !durum?.rol || durum.rol === kullanici.rol;
    return <Navigate to={(uygun && durum?.nereden) || baslangic} replace />;
  }

  function gonder(e: FormEvent) {
    e.preventDefault();
    sifirla();
    void calistir(async () => {
      try {
        await girisYap(form.kullaniciAdi, form.sifre, rol);
      } catch (hata) {
        if (hata instanceof ApiHatasi && hata.bekle > 0) baslat(hata.bekle);
        throw hata;
      }
      return 'Giriş yapıldı.';
    });
  }

  return (
    <KapiDuzeni>
      <h1>Giriş</h1>
      <form className="form" onSubmit={gonder}>
        <div className="rol-secimi" role="group" aria-label="Giriş türü">
          {ROLLER.map(([deger, ad]) => (
            <button key={deger} type="button" aria-pressed={rol === deger} onClick={() => setRol(deger)}>
              {ad}
            </button>
          ))}
        </div>
        <Alan
          etiket="Kullanıcı adı"
          autoComplete="username"
          value={form.kullaniciAdi}
          degistir={(kullaniciAdi) => setForm((f) => ({ ...f, kullaniciAdi }))}
          required
        />
        <SifreAlani
          etiket="Şifre"
          autoComplete="current-password"
          value={form.sifre}
          degistir={(sifre) => setForm((f) => ({ ...f, sifre }))}
          required
        />
        <button disabled={mesgul || !!kalan}>Giriş yap</button>
      </form>
      {kalan === null ? (
        <BildirimKutusu bildirim={bildirim} />
      ) : kalan > 0 ? (
        // role="timer": ekran okuyucu her saniyeyi seslendirmez
        <p className="bildirim hata" role="timer">
          Çok fazla hatalı deneme. {kalan} saniye sonra yeniden deneyin.
        </p>
      ) : (
        <p className="bildirim basari" role="status">
          Süre doldu, yeniden deneyebilirsiniz.
        </p>
      )}
      {rol === 'uye' ? (
        <p>
          Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
        </p>
      ) : (
        <p>Kütüphaneci hesabı kayıtla açılmaz, sistem kurulurken tanımlanır.</p>
      )}
    </KapiDuzeni>
  );
}
