import type { ImageAsset } from '@/types';
import { imageWidths } from '@/data/imageWidths';

const UNSPLASH = 'https://images.unsplash.com/photo-';

/** Builds a CDN URL. Unsplash serves AVIF/WebP automatically via auto=format. */
export function imgUrl(asset: ImageAsset, w: number, h?: number, q = 72): string {
  if (/^(https?:)?\//.test(asset.src)) return asset.src;
  const params = new URLSearchParams({ w: String(w), q: String(q), auto: 'format', fit: 'crop' });
  if (h) params.set('h', String(h));
  if (asset.focus && asset.focus !== 'center') params.set('crop', asset.focus);
  if (asset.params) new URLSearchParams(asset.params).forEach((v, k) => params.set(k, v));
  return `${UNSPLASH}${asset.src}?${params.toString()}`;
}

/** srcset across widths, keeping the aspect ratio of (w, h) */
export function imgSrcSet(asset: ImageAsset, w: number, h?: number): string | undefined {
  // Local files: the pre-made smaller copies plus the original
  const local = imageWidths[asset.src];
  if (local) {
    const last = local[local.length - 1];
    return local.map((x) => `${x === last ? asset.src : asset.src.replace(/\.webp$/, `-${x}.webp`)} ${x}w`).join(', ');
  }
  if (/^(https?:)?\//.test(asset.src)) return undefined;
  const ratio = h ? h / w : undefined;
  return [0.5, 0.75, 1, 1.5, 2]
    .map((m) => Math.round(w * m))
    .filter((x) => x >= 240 && x <= 2400)
    .map((x) => `${imgUrl(asset, x, ratio ? Math.round(x * ratio) : undefined)} ${x}w`)
    .join(', ');
}
