interface SayilarProps {
  kalemler: { ad: string; sayi: number; uyari?: boolean }[];
}

/** Sayfa başındaki özet sayılar. */
export function Sayilar({ kalemler }: SayilarProps) {
  return (
    <dl className="sayilar">
      {kalemler.map(({ ad, sayi, uyari }) => (
        <div key={ad} className={uyari && sayi > 0 ? 'uyari' : undefined}>
          <dt>{ad}</dt>
          <dd>{sayi}</dd>
        </div>
      ))}
    </dl>
  );
}
