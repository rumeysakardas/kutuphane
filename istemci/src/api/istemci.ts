// Tüm sunucu istekleri buradan geçer: adres, token ve hata çevirisi tek yerde.
const TABAN_ADRES = import.meta.env.VITE_API_ADRESI ?? 'http://localhost:8000';

/** Taban adres "/api" gibi göreli de olabilir (Docker kurulumu). */
export function wsAdresi(): string {
  const adres = new URL(`${TABAN_ADRES}/ws`, window.location.href);
  adres.protocol = adres.protocol === 'https:' ? 'wss:' : 'ws:';
  return adres.href;
}

export function kapakAdresi(kitapId: number, kapakNo: number): string {
  return `${TABAN_ADRES}/kitaplar/${kitapId}/kapak?v=${kapakNo}`;
}

/** Önizleme doğrudan Open Library'den gelir; kaydedilince kapak sunucuda saklanır. */
export function webKapagi(kapakNo: number, boy: 'M' | 'L') {
  return `https://covers.openlibrary.org/b/id/${kapakNo}-${boy}.jpg`;
}

export class ApiHatasi extends Error {
  readonly status: number;

  constructor(status: number, mesaj: string) {
    super(mesaj);
    this.status = status;
  }
}

interface IstekSecenekleri {
  metot?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  govde?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

function hataMetni(govde: unknown, status: number): string {
  if (typeof govde === 'object' && govde !== null && 'detail' in govde) {
    // 409 gibi kural hatalarında detail metindir; 422'de ise bir dizidir
    if (typeof govde.detail === 'string') return govde.detail;
  }
  return status === 422
    ? 'Girilen bilgiler geçersiz, lütfen alanları kontrol edin.'
    : `Beklenmeyen bir hata oluştu (${status}).`;
}

export async function istekGonder<T>(
  yol: string,
  { metot = 'GET', govde, token, signal }: IstekSecenekleri = {},
): Promise<T> {
  const basliklar: Record<string, string> = {};
  if (token) basliklar.Authorization = `Bearer ${token}`;

  let gonderilecek: string | URLSearchParams | undefined;
  if (govde instanceof URLSearchParams) {
    gonderilecek = govde; // form-encoded: yalnız /auth/token
  } else if (govde !== undefined) {
    basliklar['Content-Type'] = 'application/json';
    gonderilecek = JSON.stringify(govde);
  }

  let cevap: Response;
  try {
    cevap = await fetch(`${TABAN_ADRES}${yol}`, {
      method: metot,
      headers: basliklar,
      body: gonderilecek,
      signal,
    });
  } catch (hata) {
    if (signal?.aborted) throw hata;
    throw new ApiHatasi(0, 'Sunucuya ulaşılamadı. Sunucu çalışıyor mu?');
  }

  if (!cevap.ok) {
    const hataGovdesi: unknown = await cevap.json().catch(() => null);
    throw new ApiHatasi(cevap.status, hataMetni(hataGovdesi, cevap.status));
  }
  if (cevap.status === 204) return undefined as T;
  return (await cevap.json()) as T;
}
