import type { Product } from '@/types';
import { images } from './images';

/** SAMPLE products — replace with your real catalogue. price: null shows "Price on request". */
export const products: Product[] = [
  { id: 'p-food', name: 'Nutritious Wet Food', category: 'Food', description: 'Wholesome meals for everyday feeding.', price: null, image: images.prodFood, isSample: true },
  { id: 'p-treats', name: 'Crunchy Bone Biscuits', category: 'Treats', description: 'Rewarding treats for good pups.', price: null, image: images.prodTreats, isSample: true },
  { id: 'p-toy', name: 'Soft Plush Toys', category: 'Toys', description: 'Cuddly toys for gentle play.', price: null, image: images.prodToy, isSample: true },
  { id: 'p-apparel', name: 'Cosy Knit Sweaters', category: 'Accessories', description: 'Warm layers for chilly walks.', price: null, image: images.prodApparel, isSample: true },
];
