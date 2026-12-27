import type { ReactNode } from 'react';

export interface KapakTasarimi {
  /** Başlıkta geçerse bu tasarım seçilir. */
  anahtar: RegExp;
  zemin: string;
  yazi: string;
  /** 200x300 birimlik SVG içeriği; üst 110 birim başlığa ayrılmıştır. */
  cizim: ReactNode;
}

const yildizlar = (renk: string) =>
  [[24, 130], [60, 116], [170, 122], [182, 190], [18, 214], [150, 270], [40, 276], [106, 112]].map(
    ([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} fill={renk} />,
  );

export const TASARIMLAR: KapakTasarimi[] = [
  {
    anahtar: /algoritma/i,
    zemin: '#f7c548',
    yazi: '#1d2440',
    cizim: (
      <>
        <path d="M100 140L55 195M100 140L145 195M55 195L30 252M55 195L80 252M145 195L120 252M145 195L170 252" stroke="#1d2440" strokeWidth="5" />
        <path d="M100 140L145 195L120 252" stroke="#e2453c" strokeWidth="8" fill="none" />
        {[[100, 140, 19], [55, 195, 16], [145, 195, 16], [30, 252, 13], [80, 252, 13], [120, 252, 13], [170, 252, 13]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={[100, 145, 120].includes(x) ? '#e2453c' : '#1d2440'} />
        ))}
      </>
    ),
  },
  {
    anahtar: /temiz kod/i,
    zemin: '#e9f3f1',
    yazi: '#123c42',
    cizim: (
      <>
        <path d="M0 238Q50 218 100 238T200 238V300H0Z" fill="#4db6ac" />
        <path d="M0 262Q50 242 100 262T200 262V300H0Z" fill="#1f8a84" />
        <path d="M78 130Q54 130 54 152V170Q54 186 38 186Q54 186 54 202V220Q54 242 78 242M122 130Q146 130 146 152V170Q146 186 162 186Q146 186 146 202V220Q146 242 122 242" fill="none" stroke="#123c42" strokeWidth="11" strokeLinecap="round" />
        <circle cx="100" cy="186" r="21" fill="#9fdcd5" />
        <circle cx="93" cy="179" r="6" fill="#fff" />
        <circle cx="122" cy="156" r="8" fill="#9fdcd5" />
        <circle cx="84" cy="150" r="5" fill="#9fdcd5" />
      </>
    ),
  },
  {
    anahtar: /python/i,
    zemin: '#2f6690',
    yazi: '#ffffff',
    cizim: (
      <>
        <path d="M-10 268H120Q160 268 160 238T120 208H76Q42 208 42 178T76 148H128" fill="none" stroke="#1f4a6b" strokeWidth="30" strokeLinecap="round" transform="translate(5 7)" />
        <path d="M-10 268H120Q160 268 160 238T120 208H76Q42 208 42 178T76 148H128" fill="none" stroke="#ffd43b" strokeWidth="28" strokeLinecap="round" />
        <path d="M0 268H120Q160 268 160 238T120 208H76Q42 208 42 178T76 148H110" fill="none" stroke="#e0a800" strokeWidth="6" strokeDasharray="4 14" />
        <ellipse cx="136" cy="148" rx="25" ry="19" fill="#ffd43b" />
        <circle cx="143" cy="142" r="4" fill="#16324a" />
        <path d="M160 151h14l7-5m-7 5l7 5" stroke="#e2453c" strokeWidth="3" fill="none" />
      </>
    ),
  },
  {
    anahtar: /veritaban/i,
    zemin: '#ef6f4c',
    yazi: '#2a1235',
    cizim: [230, 185, 140].map((y, i) => (
      <g key={y}>
        <path d={`M42 ${y}v36a58 18 0 0 0 116 0v-36z`} fill={['#2a1235', '#54246a', '#8a3f9e'][i]} />
        <path d={`M120 ${y + 15}v37a58 18 0 0 0 38-16v-36z`} fill="#00000030" />
        <ellipse cx="100" cy={y} rx="58" ry="18" fill={['#54246a', '#8a3f9e', '#ffd9a8'][i]} />
        <circle cx="62" cy={y + 34} r="4" fill="#ffd9a8" />
      </g>
    )),
  },
  {
    anahtar: /bilgisayar ağ|network/i,
    zemin: '#16324f',
    yazi: '#ffffff',
    cizim: (
      <>
        <circle cx="100" cy="205" r="72" fill="#1f4c74" />
        <path d="M28 205H172M100 133V277M100 133Q40 205 100 277M100 133Q160 205 100 277M40 165Q100 188 160 165M40 245Q100 222 160 245" fill="none" stroke="#4c8fc0" strokeWidth="2.5" />
        <path d="M52 178L100 150L150 190L118 246L70 236Z" fill="none" stroke="#ff9f6b" strokeWidth="4" />
        {[[52, 178], [100, 150], [150, 190], [118, 246], [70, 236]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="9" fill="#ff9f6b" stroke="#16324f" strokeWidth="3" />
        ))}
      </>
    ),
  },
  {
    anahtar: /madonna/i,
    zemin: '#7d2234',
    yazi: '#fbe3d2',
    cizim: (
      <>
        <circle cx="100" cy="190" r="70" fill="#a53a45" />
        <path d="M70 176Q66 126 102 126Q138 128 133 180L138 214H64Z" fill="#2b1418" />
        <path d="M88 200h26v36H88z" fill="#e2ac8c" />
        <path d="M80 164Q80 206 101 208Q123 206 122 162Q104 160 98 146Q92 160 80 164Z" fill="#f6cdb0" />
        <path d="M87 175h9M107 175h9M95 194q6 4 12 0" stroke="#2b1418" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M14 300Q18 236 74 220Q84 246 101 252Q118 246 128 220Q182 236 186 300Z" fill="#5a3826" />
        <path d="M64 220Q46 236 66 250Q62 270 84 274Q92 292 101 300Q110 292 118 274Q140 270 136 250Q156 236 138 220Q126 248 101 254Q76 248 64 220Z" fill="#c99a6b" />
      </>
    ),
  },
  {
    anahtar: /tutunamayan/i,
    zemin: '#d9dde2',
    yazi: '#1b1f27',
    cizim: (
      <>
        <path d="M0 300V150H44V300ZM156 300V120H200V300Z" fill="#1b1f27" />
        <path d="M44 168h112" stroke="#1b1f27" strokeWidth="3" />
        <path d="M44 168Q70 180 92 200" stroke="#d3392f" strokeWidth="3" fill="none" />
        <g transform="rotate(24 104 226)" fill="#d3392f">
          <circle cx="104" cy="204" r="9" />
          <path d="M98 214h13l3 28h-18z" />
          <path d="M99 218L84 200M110 218L128 206M100 240L90 262M109 240L118 260" stroke="#d3392f" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M12 170h8v10h-8zM26 170h8v10h-8zM12 196h8v10h-8zM168 150h8v10h-8zM182 176h8v10h-8z" fill="#f4c95d" />
      </>
    ),
  },
  {
    anahtar: /saat/i,
    zemin: '#f3e0b5',
    yazi: '#4a2318',
    cizim: (
      <>
        <rect x="90" y="250" width="20" height="50" fill="#4a2318" />
        <circle cx="100" cy="198" r="68" fill="#4a2318" />
        <circle cx="100" cy="198" r="57" fill="#fff8e6" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
          <path key={a} d="M100 147v9" stroke="#4a2318" strokeWidth={a % 90 ? 2.5 : 6} transform={`rotate(${a} 100 198)`} />
        ))}
        <path d="M100 198L74 176" stroke="#4a2318" strokeWidth="7" strokeLinecap="round" />
        <path d="M100 198L128 162" stroke="#4a2318" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M100 198L104 244" stroke="#c8442b" strokeWidth="2.5" />
        <circle cx="100" cy="198" r="6" fill="#c8442b" />
      </>
    ),
  },
  {
    anahtar: /memed/i,
    zemin: '#f4a340',
    yazi: '#3b1420',
    cizim: (
      <>
        <circle cx="138" cy="158" r="32" fill="#fff0c2" />
        <path d="M0 220L48 150L84 200L122 158L200 236V300H0Z" fill="#d9603b" />
        <path d="M48 150L84 200L62 210L52 188L38 196Z" fill="#e98a5a" />
        <path d="M0 256L60 212L112 250L160 220L200 248V300H0Z" fill="#8f2f35" />
        <path d="M0 282Q60 256 110 276T200 270V300H0Z" fill="#3b1420" />
        <path d="M70 262l3-24q-9 1-9-5l9-6q1-9 7-9t7 9l8 6q0 6-9 5l5 25z" fill="#3b1420" />
        <path d="M91 226L102 264" stroke="#3b1420" strokeWidth="3" />
      </>
    ),
  },
  {
    anahtar: /nutuk/i,
    zemin: '#c8202f',
    yazi: '#ffffff',
    cizim: (
      <>
        <circle cx="86" cy="186" r="46" fill="#fff" />
        <circle cx="98" cy="186" r="37" fill="#c8202f" />
        <path d="M138 164l5.3 15.6h16.5l-13.3 9.8 5 15.8-13.5-9.6-13.5 9.6 5-15.8-13.3-9.8h16.5z" fill="#fff" transform="rotate(-18 138 186)" />
        <path d="M0 262H200V300H0Z" fill="#8e1420" />
        <path d="M0 262H200" stroke="#fff" strokeWidth="2" />
      </>
    ),
  },
  {
    anahtar: /kozmos|evren|uzay/i,
    zemin: '#1b1440',
    yazi: '#ffe9c9',
    cizim: (
      <>
        {yildizlar('#ffe9c9')}
        <path d="M22 232A84 24 -20 0 1 178 172" fill="none" stroke="#8fd3e8" strokeWidth="8" />
        <circle cx="100" cy="202" r="52" fill="#f0784f" />
        <path d="M52 182Q100 200 148 182M48 202Q100 222 152 202M58 232Q100 244 142 232" stroke="#ffb27a" strokeWidth="7" fill="none" />
        <path d="M118 153A52 52 0 0 1 100 254A64 64 0 0 0 118 153Z" fill="#1b144055" />
        <path d="M22 232A84 24 -20 0 0 178 172" fill="none" stroke="#8fd3e8" strokeWidth="8" />
      </>
    ),
  },
  {
    anahtar: /zaman/i,
    zemin: '#0d2b45',
    yazi: '#ffffff',
    cizim: (
      <>
        {yildizlar('#cfe8ff')}
        <ellipse cx="100" cy="205" rx="88" ry="34" fill="#ff8c42" transform="rotate(-14 100 205)" />
        <ellipse cx="100" cy="205" rx="70" ry="25" fill="#ffd166" transform="rotate(-14 100 205)" />
        <circle cx="100" cy="205" r="41" fill="#ffd166" />
        <circle cx="100" cy="205" r="35" fill="#050d18" />
        <path d="M17 226Q100 238 183 184" stroke="#fff2c4" strokeWidth="6" fill="none" />
      </>
    ),
  },
  {
    anahtar: /çalıkuşu/i,
    zemin: '#bfe3d0',
    yazi: '#173c33',
    cizim: (
      <>
        <path d="M-5 262Q90 236 205 252" stroke="#5a3a28" strokeWidth="8" fill="none" />
        <path d="M30 256Q16 228 30 214Q46 232 34 255ZM160 247Q152 218 170 208Q182 228 166 247ZM138 250Q150 276 138 288Q124 272 134 250Z" fill="#2f7d5f" />
        <path d="M58 188L28 158L42 206Z" fill="#8a4b2a" />
        <path d="M44 202Q60 244 104 240Q142 232 142 190Q142 160 116 158Q92 160 88 184Q70 200 44 202Z" fill="#b8652f" />
        <path d="M92 232Q136 236 140 196Q124 190 112 204Q104 226 92 232Z" fill="#f7dcb4" />
        <path d="M60 206Q88 224 106 196Q82 190 60 206Z" fill="#7a3d1f" />
        <path d="M140 176L162 182L140 187Z" fill="#f0a020" />
        <circle cx="122" cy="176" r="4" fill="#1a1010" />
        <path d="M98 240v12M110 239v12" stroke="#5a3a28" strokeWidth="3" />
      </>
    ),
  },
  {
    anahtar: /yusuf/i,
    zemin: '#274060',
    yazi: '#fdf0d5',
    cizim: (
      <>
        <circle cx="148" cy="146" r="22" fill="#fdf0d5" />
        <path d="M0 222Q60 190 120 214T200 204V300H0Z" fill="#1b2d45" />
        <path d="M20 232h48v68H20zM84 220h44v80H84zM142 238h46v62h-46z" fill="#e8c9a0" />
        <path d="M52 232h16v68H52zM114 220h14v80h-14zM174 238h14v62h-14z" fill="#c49a6c" />
        <path d="M14 234L44 210L74 234ZM78 222L106 196L134 222ZM136 240L165 216L194 240Z" fill="#b5432e" />
        <path d="M30 248h11v15H30zM95 240h11v15H95zM153 254h11v14h-11z" fill="#ffcf5c" />
      </>
    ),
  },
  {
    anahtar: /huzur/i,
    zemin: '#f6b8a0',
    yazi: '#2b2d5b',
    cizim: (
      <>
        <circle cx="100" cy="190" r="42" fill="#fff1d6" />
        <path d="M0 216Q30 192 62 208Q80 190 96 208Q140 186 200 212V240H0Z" fill="#8a6a9c" />
        <path d="M66 208v-34l3-10 3 10v34zM98 208v-34l3-10 3 10v34z" fill="#8a6a9c" />
        <path d="M0 236H200V300H0Z" fill="#3f4f8f" />
        <path d="M52 246h98l-12 18H64zM76 234h50v12H76zM96 218h10v16H96z" fill="#fff" />
        <path d="M96 218h10v6H96z" fill="#d3392f" />
        <path d="M10 276q12-8 24 0t24 0M80 284q12-8 24 0t24 0M146 274q12-8 24 0t24 0" stroke="#a9b7ea" strokeWidth="3.5" fill="none" />
      </>
    ),
  },
  {
    anahtar: /suç ve ceza/i,
    zemin: '#2c2a33',
    yazi: '#f3d9a4',
    cizim: (
      <>
        <path d="M30 300V126H170V300Z" fill="#44404f" />
        <path d="M128 126H170V300H128Z" fill="#37333f" />
        {[140, 176, 212].flatMap((y) => [46, 88, 136].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="20" height="24" fill={x === 88 && y === 176 ? '#ffc94d' : '#211f27'} />
        )))}
        <path d="M88 200L60 300H136L108 200Z" fill="#ffc94d33" />
        <path d="M94 184a4 4 0 1 1 8 0l3 16H91z" fill="#211f27" />
        <path d="M82 300V252h34v48z" fill="#a32c2c" />
      </>
    ),
  },
  {
    anahtar: /1984/,
    zemin: '#e6432f',
    yazi: '#14110f',
    cizim: (
      <>
        <path d="M100 205L-20 110M100 205L220 110M100 205L-20 200M100 205L220 200M100 205L-20 310M100 205L220 310M100 205V310M100 205V100" stroke="#c93422" strokeWidth="15" />
        <path d="M18 205Q100 130 182 205Q100 280 18 205Z" fill="#fff4e2" stroke="#14110f" strokeWidth="7" />
        <circle cx="100" cy="205" r="32" fill="#14110f" />
        <circle cx="100" cy="205" r="15" fill="#e6432f" />
        <circle cx="110" cy="194" r="7" fill="#fff4e2" />
      </>
    ),
  },
  {
    anahtar: /küçük prens/i,
    zemin: '#3a6ea5',
    yazi: '#fff3c9',
    cizim: (
      <>
        {yildizlar('#fff3c9')}
        <path d="M160 142l4 11h12l-10 7 4 12-10-7-10 7 4-12-10-7h12z" fill="#ffd34e" />
        <circle cx="96" cy="300" r="72" fill="#e9cf9c" />
        <path d="M120 233a72 72 0 0 1 40 100H96Q140 290 120 233Z" fill="#cfae74" />
        <path d="M72 262a9 5 0 1 0 1 0M104 276a12 6 0 1 0 1 0" fill="#b9955a" />
        <path d="M96 230V186" stroke="#2f7d4f" strokeWidth="5" />
        <path d="M96 214Q76 212 74 198Q94 198 96 214ZM96 206Q114 204 116 190Q98 192 96 206Z" fill="#3f9c63" />
        <path d="M78 170Q78 192 96 192Q114 192 114 170L105 177L96 164L87 177Z" fill="#e23b4a" />
      </>
    ),
  },
  {
    anahtar: /dönüşüm/i,
    zemin: '#c7d36f',
    yazi: '#26301a',
    cizim: (
      <>
        <path d="M66 182L36 164L22 172M62 210L28 210L18 222M68 236L42 256L38 272M134 182L164 164L178 172M138 210L172 210L182 222M132 236L158 256L162 272M90 146L78 122M110 146L122 122" fill="none" stroke="#26301a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="100" cy="212" rx="41" ry="55" fill="#4d3322" />
        <path d="M100 162Q142 168 141 212Q138 262 100 267Z" fill="#38241a" />
        <path d="M100 176V266" stroke="#c7d36f" strokeWidth="2.5" />
        <path d="M66 180Q100 152 134 180Q100 190 66 180Z" fill="#7a5233" />
        <circle cx="100" cy="153" r="15" fill="#26301a" />
      </>
    ),
  },
  {
    anahtar: /türlerin/i,
    zemin: '#f2ead3',
    yazi: '#23402f',
    cizim: (
      <>
        <path d="M100 300V232Q100 206 66 196M100 240Q100 210 138 198M66 196Q42 190 38 162M66 196Q74 180 72 152M138 198Q132 176 118 158M138 198Q160 190 164 158" fill="none" stroke="#23402f" strokeWidth="8" strokeLinecap="round" />
        <path d="M38 166Q14 156 26 128Q50 138 38 166Z" fill="#d9663b" />
        <path d="M72 156Q56 134 76 116Q94 134 72 156Z" fill="#e9a93c" />
        <path d="M118 160Q100 144 114 122Q136 136 118 160Z" fill="#4a8f6d" />
        <path d="M164 162Q150 138 172 120Q190 142 164 162Z" fill="#2d6f8e" />
        <path d="M0 292Q100 274 200 292V300H0Z" fill="#23402f" />
      </>
    ),
  },
  {
    anahtar: /\bgen\b/i,
    zemin: '#5b2a86',
    yazi: '#ffffff',
    cizim: (
      <>
        {[128, 146, 182, 200, 218, 254, 272, 290].map((y) => {
          const x = 44 * Math.cos(((y - 110) / 72) * Math.PI);
          return <path key={y} d={`M${100 - x} ${y}H${100 + x}`} stroke="#c9a7eb" strokeWidth="5" />;
        })}
        <path d="M56 110C56 146 144 146 144 182S56 218 56 254S100 290 110 300" fill="none" stroke="#ffc857" strokeWidth="11" />
        <path d="M144 110C144 146 56 146 56 182S144 218 144 254S100 290 90 300" fill="none" stroke="#2ec4b6" strokeWidth="11" />
      </>
    ),
  },
  {
    anahtar: /sapiens/i,
    zemin: '#e0a878',
    yazi: '#4a1f14',
    cizim: (
      <>
        <path d="M0 140Q40 120 90 134T200 126V300H0Z" fill="#c9824f" />
        <g fill="#8f2d1b" stroke="#8f2d1b" strokeLinecap="round">
          <path d="M72 218Q70 262 102 268Q134 262 132 216Q102 200 72 218Z" />
          <path d="M80 218L72 170M95 212L92 156M111 212L114 158M126 218L134 172M76 246L48 218" strokeWidth="14" />
        </g>
        <path d="M150 250q14-16 32-6l8-8-2 14q-4 12-10 10v14h-5v-12h-12v12h-5v-14z" fill="#4a1f14" />
      </>
    ),
  },
  {
    anahtar: /semaver/i,
    zemin: '#1f5c5a',
    yazi: '#ffe7b8',
    cizim: (
      <>
        <path d="M88 142q-8-10 0-18t0-16M110 142q-8-10 0-18t0-16" stroke="#9fd0c4" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M84 150h32v14H84z" fill="#c98a2b" />
        <path d="M58 166H142Q148 214 118 246H82Q52 214 58 166Z" fill="#e8b04a" />
        <path d="M116 166H142Q148 214 118 246H104Q126 210 116 166Z" fill="#c98a2b" />
        <path d="M58 180Q34 178 38 202Q44 214 60 208M142 180Q166 178 162 202Q156 214 140 208" fill="none" stroke="#e8b04a" strokeWidth="7" />
        <path d="M84 246h32l10 18H74z" fill="#c98a2b" />
        <path d="M94 222h12v8h14v12h-7v-5H94z" fill="#7a4d12" />
        <path d="M0 264H200V300H0Z" fill="#143f3e" />
        <path d="M144 236h28q-4 12 0 28h-28q4-16 0-28z" fill="#b8321f" />
      </>
    ),
  },
  {
    anahtar: /otuz beş/i,
    zemin: '#f9d5c2',
    yazi: '#3d2c4e',
    cizim: (
      <>
        <path d="M0 262Q100 226 200 262V300H0Z" fill="#3d2c4e" />
        <path d="M100 250V170M100 206L66 170M100 206L136 168M100 184L84 148M100 184L118 146M136 168L158 164M136 168L140 144" stroke="#3d2c4e" strokeWidth="7" strokeLinecap="round" />
        <path d="M100 130A46 46 0 0 0 54 178A34 34 0 0 0 100 210Z" fill="#e8743b" />
        <path d="M100 130A46 46 0 0 0 70 144Q84 160 100 158Z" fill="#f4a259" />
        {[[126, 214, 20], [150, 232, -30], [168, 202, 40]].map(([x, y, a]) => (
          <ellipse key={x} cx={x} cy={y} rx="8" ry="4" fill="#e8743b" transform={`rotate(${a} ${x} ${y})`} />
        ))}
      </>
    ),
  },
];

/** Başlığı hiçbir anahtara uymayan kitaplar için genel desenler. */
export const GENEL_CIZIMLER: ((acik: string, koyu: string) => ReactNode)[] = [
  (acik, koyu) => (
    <>
      <path d="M30 300V200a70 70 0 0 1 140 0V300Z" fill={koyu} />
      <path d="M54 300V204a46 46 0 0 1 92 0V300Z" fill={acik} />
      <path d="M78 300V208a22 22 0 0 1 44 0V300Z" fill={koyu} />
    </>
  ),
  (acik, koyu) => (
    <>
      <circle cx="136" cy="168" r="34" fill={acik} />
      <path d="M0 210Q50 180 100 210T200 210V300H0Z" fill={koyu} opacity="0.55" />
      <path d="M0 246Q50 216 100 246T200 246V300H0Z" fill={koyu} />
    </>
  ),
  (acik, koyu) => (
    <>
      <path d="M100 300V140" stroke={koyu} strokeWidth="7" />
      {[160, 200, 240].map((y) => (
        <path key={y} d={`M100 ${y + 24}Q40 ${y + 16} 40 ${y - 24}Q96 ${y - 20} 100 ${y + 24}ZM100 ${y + 24}Q160 ${y + 16} 160 ${y - 24}Q104 ${y - 20} 100 ${y + 24}Z`} fill={y === 200 ? acik : koyu} />
      ))}
    </>
  ),
  (acik, koyu) => (
    <>
      <path d="M100 176Q64 150 20 164V262Q64 248 100 274Q136 248 180 262V164Q136 150 100 176Z" fill={koyu} />
      <path d="M100 186Q68 164 32 174V248Q68 240 100 260Q132 240 168 248V174Q132 164 100 186Z" fill={acik} />
      <path d="M100 186V260" stroke={koyu} strokeWidth="4" />
    </>
  ),
];

/** Genel desenlerin renkleri: zemin, yazı, açık, koyu. */
export const GENEL_RENKLER = [
  ['#2a6f77', '#ffffff', '#ffd27d', '#123f45'],
  ['#f2b134', '#332014', '#fff3d1', '#a8451f'],
  ['#d95d5b', '#ffffff', '#ffd9c2', '#7c2438'],
  ['#5c5aa8', '#ffffff', '#f7c6d9', '#2b2a62'],
  ['#a9cfe0', '#16354a', '#ffffff', '#2c6485'],
];
