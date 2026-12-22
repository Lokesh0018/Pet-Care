import type { ImageAsset } from '@/types';

// Local photography and AI-generated illustrations.
export const images = {
  // Local photos (public/images) supplied for the welcome hero
  heroDog: { src: '/images/hero-pomeranian.webp', alt: 'Fluffy Pomeranian with a freshly groomed coat, smiling with its head tilted' },
  heroPuppy: { src: '/images/hero-puppy.webp', alt: 'Fluffy cream puppy peeking over a soft blanket in warm sunlight' },
  about: { src: '/images/about.webp', alt: 'Golden retriever and tabby sleeping together' },
  aboutCare: { src: '/images/svc-grooming.webp', alt: 'Groomer brushing a small dog' },
  pricing: { src: '/images/pricing.webp', alt: 'Groomed cockapoo wearing a green bow tie' },
  testimonials: { src: '/images/testimonials.webp', alt: 'Woman hugging a golden retriever' },
  cta: { src: '/images/cta.webp', alt: 'Orange cat reaching up with one paw' },

  // Illustrative service comparisons
  baGroomingBefore: { src: '/images/ba-grooming-before.webp', alt: 'White dog with long hair covering its eyes' },
  baGroomingAfter: { src: '/images/ba-grooming-after.webp', alt: 'White dog with a rounded trim and clear eyes' },
  baSpaBefore: { src: '/images/ba-spa-before.webp', alt: 'Golden retriever with mud on its face and chest' },
  baSpaAfter: { src: '/images/ba-spa-after.webp', alt: 'Golden retriever with clean dry fur' },
  baDaycareBefore: { src: '/images/ba-daycare-before.webp', alt: 'Beagle waiting alone at home' },
  baBoardingBefore: { src: '/images/ba-boarding-before.webp', alt: 'French bulldog beside an overnight bag' },
  baStoreBefore: { src: '/images/ba-store-before.webp', alt: 'Chocolate Labrador with a worn tennis ball' },
  baStoreAfter: { src: '/images/ba-store-after.webp', alt: 'Chocolate Labrador holding a plush duck' },

  svcGrooming: { src: '/images/svc-grooming.webp', alt: 'Groomer brushing a small dog' },
  svcSpa: { src: '/images/svc-spa.webp', alt: 'Dog enjoying a bubble bath' },
  svcDaycare: { src: '/images/svc-daycare.webp', alt: 'Beagle running with a friend in the play yard' },
  svcBoarding: { src: '/images/svc-boarding.webp', alt: 'French bulldog settled into a padded bed' },
  svcStore: { src: '/images/svc-store.webp', alt: 'Plush toys on a shop shelf' },
  svcVet: { src: '/images/svc-vet.webp', alt: 'Vet examining a puppy' },

  galWhiteDog: { src: '/images/gal-white-dog.webp', alt: 'Fluffy white dog running on grass' },
  galEars: { src: '/images/gal-ears.webp', alt: 'Spaniel bounding across the grass' },
  galCatDog: { src: '/images/gal-cat-dog.webp', alt: 'Tabby and border collie on the lawn' },
  galOrangeCat: { src: '/images/gal-orange-cat.webp', alt: 'Ginger cat basking in sunlight' },
  galKitten: { src: '/images/gal-kitten.webp', alt: 'Grey kitten asleep under a blanket' },
  galPuppy: { src: '/images/gal-puppy.webp', alt: 'Golden puppy on a grooming table' },
  galOwner: { src: '/images/gal-owner.webp', alt: 'Man cuddling his dog on the sofa' },
  galFriends: { src: '/images/gal-friends.webp', alt: 'Two puppies playing outside' },

  prodTreats: { src: '/images/prod-treats.webp', alt: 'Bone-shaped dog biscuits' },
  prodFood: { src: '/images/prod-food.webp', alt: 'Bowl of chunky wet dog food' },
  prodToy: { src: '/images/prod-toy.webp', alt: 'Soft knitted duck toy' },
  prodApparel: { src: '/images/prod-apparel.webp', alt: 'Terrier wearing a rust knit sweater' },
} satisfies Record<string, ImageAsset>;
