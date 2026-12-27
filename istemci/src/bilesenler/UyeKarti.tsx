import type { Kullanici } from '../tipler';

interface UyeKartiProps {
  kullanici: Kullanici;
  elinde: number;
  geciken: number;
}

const LIMIT = 3; // sunucudaki ODUNC_LIMITI ile aynı

/** Kütüphane kartı görünümünde üye özeti. */
export function UyeKarti({ kullanici, elinde, geciken }: UyeKartiProps) {
  return (
    <div className="uye-karti">
      <p>Kampüs Kütüphanesi üye kartı</p>
      <strong>{kullanici.kullaniciAdi}</strong>
      <dl>
        <div>
          <dt>Üye numarası</dt>
          <dd>{kullanici.id}</dd>
        </div>
        <div>
          <dt>Elinde</dt>
          <dd>
            {elinde} / {LIMIT}
          </dd>
        </div>
        <div className={geciken > 0 ? 'uyari' : undefined}>
          <dt>Geciken</dt>
          <dd>{geciken}</dd>
        </div>
      </dl>
    </div>
  );
}
