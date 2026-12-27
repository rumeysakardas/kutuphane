import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useOturum } from '../context/oturum';
import { useCanliBildirim } from '../hooks/useCanliBildirim';
import { AramaFormu } from './AramaFormu';

export function Yerlesim() {
  const { kullanici, cikisYap } = useOturum();
  const git = useNavigate();
  const { pathname } = useLocation();
  const { bildirim, kapat } = useCanliBildirim();
  // Ana sayfanın kendi arama kutusu var; giriş ve kayıtta arama gerekmez
  const aramaGoster = !['/', '/giris', '/kayit'].includes(pathname);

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
        {aramaGoster && (
          <AramaFormu key={pathname} ilkDeger="" ara={(q) => git(q ? `/?${new URLSearchParams({ q })}` : '/')} />
        )}
        <nav aria-label="Ana menü">
          <NavLink to="/" end>
            Katalog
          </NavLink>
          {kullanici?.rol === 'uye' && <NavLink to="/hesabim">Ödünçlerim</NavLink>}
          {kullanici?.rol === 'kutuphaneci' && (
            <>
              <NavLink to="/kutuphaneci" end>
                Ödünç ve iade
              </NavLink>
              <NavLink to="/kutuphaneci/kitap-ekle">Kitap ekle</NavLink>
            </>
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
        <Outlet context={bildirim} />
      </main>
      <div className="canli" role="status">
        {bildirim && (
          <div>
            <strong>Sıranız geldi</strong>
            <p>“{bildirim.kitapBaslik}” iade edildi ve sizin için ayrıldı.</p>
            <Link className="dugme" to={`/kitaplar/${bildirim.kitapId}`} onClick={kapat}>
              Kitaba git
            </Link>
            <button type="button" className="metin" onClick={kapat}>
              Kapat
            </button>
          </div>
        )}
      </div>
      <footer className="alt">
        <p>
          <strong>Kampüs Kütüphanesi</strong>
        </p>
        <p>Ödünç süresi 14 gündür ve bir kez 7 gün uzatılabilir. Bir üye en çok 3 kitap alabilir.</p>
      </footer>
    </>
  );
}
