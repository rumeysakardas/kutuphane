import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Alan } from '../bilesenler/Alan';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KapiDuzeni } from '../bilesenler/KapiDuzeni';
import { SifreAlani } from '../bilesenler/SifreAlani';
import { useOturum } from '../context/oturum';
import { useIslem } from '../hooks/useIslem';
import type { Rol } from '../tipler';

export function GirisSayfasi() {
  const { kullanici, girisYap } = useOturum();
  const { bildirim, mesgul, calistir } = useIslem();
  const konum = useLocation();
  const [form, setForm] = useState({ kullaniciAdi: '', sifre: '' });

  if (kullanici) {
    // Girişten sonra istenen sayfaya dönülür; sayfa başka role aitse ana sayfaya
    const durum = konum.state as { nereden?: string; rol?: Rol } | null;
    const uygun = !durum?.rol || durum.rol === kullanici.rol;
    return <Navigate to={(uygun && durum?.nereden) || '/'} replace />;
  }

  function gonder(e: FormEvent) {
    e.preventDefault();
    void calistir(async () => {
      await girisYap(form.kullaniciAdi, form.sifre);
      return 'Giriş yapıldı.';
    });
  }

  return (
    <KapiDuzeni>
      <h1>Giriş</h1>
      <form className="form" onSubmit={gonder}>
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
        <button disabled={mesgul}>Giriş yap</button>
      </form>
      <BildirimKutusu bildirim={bildirim} />
      <p>
        Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
      </p>
    </KapiDuzeni>
  );
}
