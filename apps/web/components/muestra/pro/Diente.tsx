// Una muela dibujada, blanca y con volumen (sistema/221), como el diente que flota en Orthosense: sin foto de banco.
export function Diente({ className = "", tono = "#16206B" }: { className?: string; tono?: string }) {
  return (
    <svg viewBox="0 0 320 420" className={className} aria-hidden>
      <defs>
        <radialGradient id="di-luz" cx="38%" cy="22%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#f4f2ee" />
          <stop offset=".8" stopColor="#dcd8d0" />
          <stop offset="1" stopColor="#c4bfb5" />
        </radialGradient>
        <linearGradient id="di-raiz" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efece6" />
          <stop offset="1" stopColor="#c9c3b8" />
        </linearGradient>
        <radialGradient id="di-sombra" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={tono} stopOpacity=".22" />
          <stop offset="1" stopColor={tono} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="404" rx="110" ry="14" fill="url(#di-sombra)" />
      {/* Raíces */}
      <path d="M92 196 C 84 262, 96 330, 118 372 C 128 390, 146 386, 146 364 C 147 316, 150 282, 160 262 C 170 282, 173 316, 174 364 C 174 386, 192 390, 202 372 C 224 330, 236 262, 228 196 Z" fill="url(#di-raiz)" />
      {/* Corona */}
      <path d="M70 92 C 70 50, 104 26, 130 34 C 144 38, 150 46, 160 46 C 170 46, 176 38, 190 34 C 216 26, 250 50, 250 92 C 252 146, 238 192, 222 214 C 200 236, 120 236, 98 214 C 82 192, 68 146, 70 92 Z" fill="url(#di-luz)" />
      <path d="M104 64 C 124 52, 144 60, 152 76" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".9" />
      <path d="M118 210 C 140 224, 182 224, 204 210" fill="none" stroke="#b9b3a8" strokeWidth="2" opacity=".5" />
    </svg>
  );
}
