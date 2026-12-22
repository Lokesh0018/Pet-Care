import type { ImageAsset } from '@/types';
import { imgSrcSet, imgUrl } from '@/lib/img';
import { cn } from '@/lib/cn';

interface ImgProps {
  asset: ImageAsset;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  alt?: string;
}

/** Responsive, CLS-safe image. Below-the-fold images lazy-load by default. */
export function Img({ asset, width, height, sizes = '100vw', priority, className, alt }: ImgProps) {
  return (
    <img
      src={imgUrl(asset, width, height)}
      srcSet={imgSrcSet(asset, width, height)}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt ?? asset.alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      className={cn('block h-full w-full object-cover', className)}
    />
  );
}
