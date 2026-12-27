import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useOturum } from '../context/oturum';

export function Yerlesim() {
  const { kullanici, cikisYap } = useOturum();
  const git = useNavigate();

  function cikis() {
    cikisYap();
    git('/');
  }

  return (
    <>
      <header className="ust">
        <Link to="/" className="marka">
          <img src="/favicon.svg" alt="" />
          Kampüs Kütüphanesi
        </Link>
        <nav aria-label="Ana menü">
          <NavLink to="/" end>
            Katalog
          </NavLink>
          {kullanici?.rol === 'uye' && <NavLink to="/hesabim">Ödünçlerim</NavLink>}
          {kullanici?.rol === 'kutuphaneci' && (
            <NavLink to="/kutuphaneci">Ödünç ve iade</NavLink>
          )}
          {kullanici ? (
            <button type="button" className="ikincil" onClick={cikis}>
              Çıkış ({kullanici.kullaniciAdi})
            </button>
          ) : (
            <>
              <NavLink to="/giris">Giriş</NavLink>
              <NavLink to="/kayit">Kayıt ol</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="alt">
        <p>
          <strong>Kampüs Kütüphanesi</strong>
        </p>
        <p>Ödünç süresi 14 gündür ve bir kez 7 gün uzatılabilir. Bir üye en çok 3 kitap alabilir.</p>
      </footer>
    </>
  );
}
