import { useId, useState, type InputHTMLAttributes } from 'react';

interface SifreAlaniProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type'> {
  etiket: string;
  degistir: (deger: string) => void;
}

/** Göz düğmesiyle gösterilip gizlenebilen şifre alanı. */
export function SifreAlani({ etiket, degistir, ...girdi }: SifreAlaniProps) {
  const id = useId();
  const [acik, setAcik] = useState(false);
  return (
    <div className="alan">
      <label htmlFor={id}>{etiket}</label>
      <div className="sifre">
        <input {...girdi} id={id} type={acik ? 'text' : 'password'} onChange={(e) => degistir(e.target.value)} />
        {/* type="button": form gönderilmesin */}
        <button type="button" aria-label={acik ? 'Gizle' : 'Göster'} title={acik ? 'Gizle' : 'Göster'} onClick={() => setAcik(!acik)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M2 12Q12 0 22 12Q12 24 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {acik && <path d="M4 3L20 21" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
