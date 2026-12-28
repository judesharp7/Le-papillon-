'use client'

/** 2D SVG butterfly fallback for low-end devices and reduced-motion users. */
export function ButterflyFallback({ size = 220 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      role="img"
      aria-label="Le Papillon butterfly"
      className="butterfly-svg-fallback"
    >
      <defs>
        <linearGradient id="bp-left" x1="20" y1="30" x2="120" y2="210" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6c63ff" />
          <stop offset="1" stopColor="#48c6ef" />
        </linearGradient>
        <linearGradient id="bp-right" x1="220" y1="30" x2="120" y2="210" gradientUnits="userSpaceOnUse">
          <stop stopColor="#48c6ef" />
          <stop offset="1" stopColor="#ff6b9d" />
        </linearGradient>
        <filter id="bp-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#bp-glow)">
        <g className="bp-wing bp-wing-left" style={{ transformOrigin: '120px 120px' }}>
          <path d="M120 120C96 54 36 28 22 76C10 118 56 134 120 120Z" fill="url(#bp-left)" fillOpacity="0.85" />
          <path d="M120 124C94 130 40 146 52 188C64 222 110 186 120 124Z" fill="url(#bp-left)" fillOpacity="0.65" />
          <path d="M120 120C96 62 42 44 34 80" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
        </g>
        <g className="bp-wing bp-wing-right" style={{ transformOrigin: '120px 120px' }}>
          <path d="M120 120C144 54 204 28 218 76C230 118 184 134 120 120Z" fill="url(#bp-right)" fillOpacity="0.85" />
          <path d="M120 124C146 130 200 146 188 188C176 222 130 186 120 124Z" fill="url(#bp-right)" fillOpacity="0.65" />
          <path d="M120 120C144 62 198 44 206 80" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
        </g>
        <path d="M120 88C124 104 124 152 120 172C116 152 116 104 120 88Z" fill="#e0e6ff" fillOpacity="0.9" />
        <path d="M119 90C110 70 102 62 94 58M121 90C130 70 138 62 146 58" stroke="#a89fff" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}
