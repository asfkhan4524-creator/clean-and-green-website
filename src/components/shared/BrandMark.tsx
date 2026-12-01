/**
 * BrandMark — official Clean & Green Malakand tree glyph.
 *
 * A professional, semi-realistic tree mark: a layered foliage crown with
 * volume shading (light from the top-left), a tapered flared trunk and a
 * soft ground shadow. Transparent background so it floats cleanly on any
 * surface — inside `icon3d` buttons it is centered and given lift by the
 * `.icon3d > svg` drop-shadow rule.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id="gcm-bm-canopy-main" x1="18" y1="10" x2="46" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#55D89F" />
          <stop offset="0.5" stopColor="#19A876" />
          <stop offset="1" stopColor="#0B6C4E" />
        </linearGradient>
        <linearGradient id="gcm-bm-canopy-deep" x1="20" y1="14" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#159068" />
          <stop offset="1" stopColor="#053A2C" />
        </linearGradient>
        <linearGradient id="gcm-bm-canopy-light" x1="20" y1="12" x2="36" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8FF0C2" />
          <stop offset="1" stopColor="#2FBE8A" />
        </linearGradient>
        <linearGradient id="gcm-bm-trunk" x1="28" y1="30" x2="38" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A87248" />
          <stop offset="0.55" stopColor="#7A5030" />
          <stop offset="1" stopColor="#4E311D" />
        </linearGradient>
        <radialGradient id="gcm-bm-sheen" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#E9FFF4" stopOpacity="0.45" />
          <stop offset="0.7" stopColor="#E9FFF4" stopOpacity="0" />
          <stop offset="1" stopColor="#E9FFF4" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="32.2" cy="55.6" rx="13.4" ry="2.4" fill="#04241B" opacity="0.3" />

      {/* trunk — tapered with natural flare at the base */}
      <path
        d="M27.9 55.4 C29.3 52.3 30.0 47.8 30.0 42.5 L30.0 32.0 L34.1 32.0 L34.1 42.7 C34.1 48.0 34.8 52.5 36.2 55.4 Z"
        fill="url(#gcm-bm-trunk)"
        stroke="rgba(2, 22, 16, 0.35)"
        strokeWidth="0.7"
      />

      {/* crown silhouette — unified dark rim for depth separation */}
      <g fill="#021B14" opacity="0.6">
        <circle cx="20.2" cy="27.6" r="11.8" />
        <circle cx="31.6" cy="19.6" r="13.8" />
        <circle cx="43.4" cy="26.8" r="11.6" />
        <circle cx="25.2" cy="32.6" r="10.6" />
        <circle cx="38.4" cy="31.6" r="10.8" />
        <circle cx="32" cy="29.4" r="11.6" />
      </g>

      {/* deep foliage layer */}
      <g fill="url(#gcm-bm-canopy-deep)">
        <circle cx="20.2" cy="27.6" r="10.4" />
        <circle cx="31.6" cy="19.6" r="12.4" />
        <circle cx="43.4" cy="26.8" r="10.2" />
        <circle cx="25.2" cy="32.6" r="9.2" />
        <circle cx="38.4" cy="31.6" r="9.4" />
        <circle cx="32" cy="29.4" r="10.2" />
      </g>

      {/* main foliage layer — catches light from the top-left */}
      <g fill="url(#gcm-bm-canopy-main)">
        <circle cx="21.6" cy="25.6" r="9.0" />
        <circle cx="31.8" cy="17.8" r="10.8" />
        <circle cx="42.0" cy="24.8" r="8.8" />
        <circle cx="26.2" cy="30.2" r="8.0" />
        <circle cx="37.2" cy="29.2" r="8.2" />
        <circle cx="31.8" cy="26.6" r="9.2" />
      </g>

      {/* sunlit foliage clusters */}
      <g fill="url(#gcm-bm-canopy-light)">
        <circle cx="25.2" cy="18.4" r="5.4" />
        <circle cx="34.4" cy="14.6" r="4.4" />
        <circle cx="19.8" cy="23.6" r="3.8" />
        <circle cx="41.4" cy="22.0" r="3.6" />
      </g>

      {/* soft sheen over the crown */}
      <circle cx="27" cy="18" r="13.5" fill="url(#gcm-bm-sheen)" />

      {/* leaf glints */}
      <circle cx="23.2" cy="16.2" r="1.2" fill="#DCF9EC" opacity="0.9" />
      <circle cx="31" cy="12.6" r="1.0" fill="#DCF9EC" opacity="0.8" />
      <circle cx="17.8" cy="21.8" r="0.9" fill="#DCF9EC" opacity="0.75" />
    </svg>
  );
}
