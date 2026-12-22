import type { GalleryItem } from '@/types';
import { images } from './images';

/**
 * Gallery photos. Shapes are ordered so the 4-column grid fills without gaps
 * (first six = tall, wide, 4 × square; the last two are wide). Add genuine before/after grooming photos of your own clients here
 * (with their permission) — stock photos are never presented as transformations.
 */
export const gallery: GalleryItem[] = [
  { id: 'g1', image: images.galWhiteDog, caption: 'Fresh, fluffy and full of zoomies', category: 'Grooming', shape: 'tall' },
  { id: 'g2', image: images.galCatDog, caption: 'Best friends, sunny afternoons', category: 'Family', shape: 'wide' },
  { id: 'g3', image: images.galOrangeCat, caption: 'Pure contentment', category: 'Cats', shape: 'square' },
  { id: 'g4', image: images.galEars, caption: 'Outdoor playtime', category: 'Play', shape: 'square' },
  { id: 'g5', image: images.galPuppy, caption: 'Soft coat, softer heart', category: 'Grooming', shape: 'square' },
  { id: 'g6', image: images.galKitten, caption: 'Cosy nap time', category: 'Cats', shape: 'square' },
  { id: 'g7', image: images.galOwner, caption: 'Family time at home', category: 'Family', shape: 'wide' },
  { id: 'g8', image: images.galFriends, caption: 'Partners in mischief', category: 'Play', shape: 'wide' },
];
