import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useOturum } from '../context/oturum';
import type { Rol } from '../tipler';

interface KorumaliRotaProps {
  rol: Rol;
  children: ReactNode;
}

/** Yalnız kullanıcıya yol gösterir; asıl yetki denetimi sunucudadır. */
export function KorumaliRota({ rol, children }: KorumaliRotaProps) {
  const { kullanici } = useOturum();
  const konum = useLocation();
  if (!kullanici) {
    return <Navigate to="/giris" replace state={{ nereden: konum.pathname, rol }} />;
  }
  if (kullanici.rol !== rol) {
    return (
      <p className="bildirim hata" role="alert">
        Bu sayfaya erişim yetkiniz yok.
      </p>
    );
  }
  return children;
}
