import { ArrowUpRight, Bone, Puzzle, Shirt, Sparkles, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import type { Product } from '@/types';
import { formatPrice } from '@/lib/format';
import { Img } from '@/components/common/Img';
import { cn } from '@/lib/cn';

const categoryIcon: Record<Product['category'], LucideIcon> = {
  Food: UtensilsCrossed,
  Treats: Bone,
  Toys: Puzzle,
  Grooming: Sparkles,
  Accessories: Shirt,
};

/** Tints rotate so neighbouring cards never share a backdrop */
const tints = ['bg-wheat', 'bg-[#f6e6d6]', 'bg-[#efe1c9]', 'bg-[#f3dcc4]'];

export function ProductCard({ product, index, onEnquire }: { product: Product; index: number; onEnquire: (p: Product) => void }) {
  const Icon = categoryIcon[product.category];
  return (
    <article className="group relative flex h-full flex-col rounded-[2rem] bg-white p-3 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-2 hover:shadow-[var(--shadow-lift)]">
      <div className={cn('relative aspect-[4/4.3] overflow-hidden rounded-[1.6rem]', tints[index % tints.length])}>
        <Img
          asset={product.image}
          width={560}
          height={600}
          sizes="(min-width: 1024px) 290px, (min-width: 640px) 45vw, 78vw"
          className="transition-transform duration-[1.1s] ease-[var(--ease-out-soft)] group-hover:scale-[1.07]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1.5 pl-2 pr-3 text-xs font-semibold text-walnut shadow-sm">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-wheat">
            <Icon className="h-3 w-3" aria-hidden="true" />
          </span>
          {product.category}
        </span>
        {product.isSample && (
          <span className="absolute right-3 top-3 rounded-full bg-espresso/85 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-wider text-cream">
            Sample
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
        <h3 className="font-display text-lg font-semibold leading-snug text-charcoal">{product.name}</h3>
        <p className="mb-5 mt-1.5 text-sm leading-relaxed text-muted">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-wheat-deep pt-4">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted">Price</p>
            <p className="font-display text-sm font-semibold leading-tight text-walnut">{product.price == null ? 'On request' : formatPrice(product.price)}</p>
          </div>
          <button
            type="button"
            onClick={() => onEnquire(product)}
            aria-label={`Enquire about ${product.name}`}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-walnut pl-4 pr-3 font-display text-sm font-semibold text-cream transition-colors duration-200 hover:bg-espresso"
          >
            Enquire
            <span className="grid h-6 w-6 place-items-center rounded-full bg-cream/15 transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
