import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { istekGonder } from '../api/istemci';
import { Alan } from '../bilesenler/Alan';
import { BildirimKutusu } from '../bilesenler/BildirimKutusu';
import { KapiDuzeni } from '../bilesenler/KapiDuzeni';
import { SifreAlani } from '../bilesenler/SifreAlani';
import { useOturum } from '../context/oturum';
import { useIslem } from '../hooks/useIslem';

export function KayitSayfasi() {
  const { kullanici, girisYap } = useOturum();
  const { bildirim, mesgul, calistir } = useIslem();
  const [form, setForm] = useState({ kullaniciAdi: '', sifre: '', tekrar: '' });

  if (kullanici) return <Navigate to="/" replace />;

  function gonder(e: FormEvent) {
    e.preventDefault();
    void calistir(async () => {
      if (form.sifre !== form.tekrar) throw new Error('Şifreler aynı değil.');
      const { kullaniciAdi, sifre } = form;
      await istekGonder('/auth/kayit', { metot: 'POST', govde: { kullaniciAdi, sifre } });
      await girisYap(kullaniciAdi, sifre);
      return 'Hesabınız oluşturuldu.';
    });
  }

  return (
    <KapiDuzeni>
      <h1>Kayıt ol</h1>
      <form className="form" onSubmit={gonder}>
        <Alan
          etiket="Kullanıcı adı (en az 3 karakter, boşluksuz)"
          autoComplete="username"
          minLength={3}
          maxLength={30}
          value={form.kullaniciAdi}
          degistir={(kullaniciAdi) => setForm((f) => ({ ...f, kullaniciAdi }))}
          required
        />
        <SifreAlani
          etiket="Şifre (en az 8 karakter)"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          value={form.sifre}
          degistir={(sifre) => setForm((f) => ({ ...f, sifre }))}
          required
        />
        <SifreAlani
          etiket="Şifre tekrar"
          autoComplete="new-password"
          value={form.tekrar}
          degistir={(tekrar) => setForm((f) => ({ ...f, tekrar }))}
          required
        />
        <button disabled={mesgul}>Kayıt ol</button>
      </form>
      <BildirimKutusu bildirim={bildirim} />
    </KapiDuzeni>
  );
}
