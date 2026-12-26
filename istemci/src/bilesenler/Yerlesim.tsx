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
          Kampüs Kütüphanesi
        </Link>
        <nav aria-label="Ana menü">
          <NavLink to="/" end>
            Katalog
          </NavLink>
          {kullanici?.rol === 'uye' && <NavLink to="/hesabim">Hesabım</NavLink>}
          {kullanici?.rol === 'kutuphaneci' && (
            <NavLink to="/kutuphaneci">Yönetim</NavLink>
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
    </>
  );
}
