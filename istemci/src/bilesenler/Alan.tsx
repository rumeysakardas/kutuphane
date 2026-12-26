import type { InputHTMLAttributes } from 'react';

interface AlanProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  etiket: string;
  degistir: (deger: string) => void;
}

/** Etiketi kendine bağlı, kontrollü metin alanı. */
export function Alan({ etiket, degistir, ...girdi }: AlanProps) {
  return (
    <label className="alan">
      <span>{etiket}</span>
      <input {...girdi} onChange={(e) => degistir(e.target.value)} />
    </label>
  );
}
