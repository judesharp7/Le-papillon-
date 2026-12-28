'use client'

/** Brand butterfly mark with an elegant wing-draw animation (transform/opacity only). */
export function ButterflyMark({ size = 36, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Le Papillon"
      className={animated ? 'bp-mark' : undefined}
    >
      <defs>
        <linearGradient id="bp-wing-v" x1="4" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6c63ff" />
          <stop offset="1" stopColor="#48c6ef" />
        </linearGradient>
        <linearGradient id="bp-wing-c" x1="60" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#48c6ef" />
          <stop offset="1" stopColor="#ff6b9d" />
        </linearGradient>
      </defs>
      <path
        className="bp-wing-l"
        d="M32 32C22 10 3 11 10 31C3 51 22 53 32 32Z"
        fill="url(#bp-wing-v)"
        fillOpacity="0.9"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.75"
      />
      <path
        className="bp-wing-r"
        d="M32 32C42 10 61 11 54 31C61 51 42 53 32 32Z"
        fill="url(#bp-wing-c)"
        fillOpacity="0.9"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.75"
      />
      <path d="M32 20C33.4 26 33.4 40 32 46C30.6 40 30.6 26 32 20Z" fill="#e0e6ff" />
      <circle cx="32" cy="32" r="2.2" fill="#fff" fillOpacity="0.9" />
    </svg>
  )
}
