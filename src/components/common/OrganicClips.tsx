/** Shared SVG clip paths (objectBoundingBox units) for organic photo masks */
export function OrganicClips() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="blob-cta" clipPathUnits="objectBoundingBox">
          <path d="M0.12,0.18 C0.24,0.02,0.52,-0.02,0.74,0.06 C0.94,0.13,1.01,0.36,0.98,0.58 C0.95,0.8,0.8,0.98,0.56,0.99 C0.32,1.0,0.08,0.9,0.02,0.66 C-0.02,0.48,0.03,0.3,0.12,0.18 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
