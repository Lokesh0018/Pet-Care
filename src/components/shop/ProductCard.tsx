import { MessageSquareText } from 'lucide-react';
import type { Product } from '@/types';
import { formatPrice } from '@/lib/format';
import { Img } from '@/components/common/Img';

export function ProductCard({ product, onEnquire }: { product: Product; onEnquire: (p: Product) => void }) {
  return (
    <article data-product className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-2 hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-square overflow-hidden bg-beige">
        <Img asset={product.image} width={520} height={520} sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 75vw" className="transition-transform duration-[1.1s] ease-[var(--ease-out-soft)] group-hover:scale-110" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-forest backdrop-blur">{product.category}</span>
        {product.isSample && <span className="absolute right-3 top-3 rounded-full bg-honey px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-forest-deep">Sample</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold">{product.name}</h3>
        <p className="mt-1 text-sm text-muted">{product.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="font-display text-sm font-semibold leading-tight text-forest">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => onEnquire(product)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-forest px-4 font-display text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
            aria-label={`Enquire about ${product.name}`}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" /> Enquire
          </button>
        </div>
      </div>
    </article>
  );
}
