interface YuklemeDurumuProps {
  hata: string | null;
  yenile: () => void;
}

/** Veri henüz yokken gösterilir: ya yükleniyordur ya da hata vardır. */
export function YuklemeDurumu({ hata, yenile }: YuklemeDurumuProps) {
  if (!hata) return <p role="status">Yükleniyor…</p>;
  return (
    <div className="bildirim hata" role="alert">
      <p>{hata}</p>
      <button type="button" onClick={yenile}>
        Tekrar dene
      </button>
    </div>
  );
}
