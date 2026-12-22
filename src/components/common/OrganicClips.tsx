/** Shared SVG clip paths (objectBoundingBox units) for organic photo masks */
export function OrganicClips() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="blob-hero" clipPathUnits="objectBoundingBox">
          <path d="M0.08,0.2 C0.15,0.05,0.34,0.0,0.53,0.01 C0.74,0.02,0.92,0.09,0.97,0.29 C1.01,0.47,0.99,0.7,0.91,0.85 C0.81,1.0,0.56,1.0,0.35,0.98 C0.15,0.95,0.03,0.85,0.01,0.63 C0.0,0.46,0.02,0.32,0.08,0.2 Z" />
        </clipPath>
        <clipPath id="blob-about" clipPathUnits="objectBoundingBox">
          <path d="M0.04,0.32 C0.08,0.1,0.32,0.0,0.58,0.02 C0.84,0.04,1.0,0.2,0.99,0.45 C0.98,0.7,0.9,0.93,0.66,0.98 C0.42,1.02,0.17,0.96,0.07,0.78 C-0.01,0.63,0.01,0.47,0.04,0.32 Z" />
        </clipPath>
        <clipPath id="blob-cta" clipPathUnits="objectBoundingBox">
          <path d="M0.12,0.18 C0.24,0.02,0.52,-0.02,0.74,0.06 C0.94,0.13,1.01,0.36,0.98,0.58 C0.95,0.8,0.8,0.98,0.56,0.99 C0.32,1.0,0.08,0.9,0.02,0.66 C-0.02,0.48,0.03,0.3,0.12,0.18 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
