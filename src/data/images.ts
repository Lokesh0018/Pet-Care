import type { ImageAsset } from '@/types';

/**
 * Photography registry. Placeholder photos are from Unsplash (free under the Unsplash License).
 * Replace with your own photos by setting src to an absolute URL or a /public path.
 * Each photo is used once across the site.
 */
export const images = {
  // Local photos (public/images) supplied for the welcome hero
  heroDog: { src: '/images/hero-pomeranian.webp', alt: 'Fluffy Pomeranian with a freshly groomed coat, smiling with its head tilted' },
  heroPuppy: { src: '/images/hero-puppy.webp', alt: 'Fluffy cream puppy peeking over a soft blanket in warm sunlight' },
  about: { src: '1450778869180-41d0601e046e', alt: 'A dog and a cat resting closely together', focus: 'entropy' },
  pricing: { src: '1527526029430-319f10814151', alt: 'Shih Tzu with a red bow after a grooming session', focus: 'faces' },
  testimonials: { src: '1601758124510-52d02ddb7cbd', alt: 'Happy couple at home hugging their dog', params: 'crop=focalpoint&fp-x=0.5&fp-y=0.62&fp-z=1.3' },
  cta: { src: '1592194996308-7b43878e84a6', alt: 'Playful cat reaching up with one paw', focus: 'faces' },

  // Before / after comparison photos (samples from Unsplash — replace with your own results)
  baGroomingBefore: { src: '1779627943486-8c643dc76d14', alt: 'Shaggy white dog with long fur covering its eyes', focus: 'faces' },
  baGroomingAfter: { src: '1789847000008-207fd9e23ed5', alt: 'Neatly groomed white poodle with bows in its ears', focus: 'faces' },
  baSpaBefore: { src: '1572262645366-10bc6db6340f', alt: 'Muddy curly-coated dog sitting on wet ground', focus: 'faces' },
  baSpaAfter: { src: '1611173622933-91942d394b04', alt: 'Freshly bathed Pomeranian wrapped in a pink towel being brushed', focus: 'faces' },
  baDaycareBefore: { src: '1603724819619-a0858e51e762', alt: 'Dog waiting alone, looking out of a window', focus: 'faces' },
  baBoardingBefore: { src: '1767978278701-220ba20b2777', alt: 'Dog resting its head on the floor, waiting', focus: 'faces' },
  baStoreBefore: { src: '1455103493930-a116f655b6c5', alt: 'Bored dog lying flat on a rug', focus: 'faces' },
  baStoreAfter: { src: '1627323721367-94128c3fa0f7', alt: 'Golden retriever carrying a plush chicken toy', focus: 'center' },

  svcGrooming: { src: '1516734212186-a967f81ad0d7', alt: 'Groomer gently handling a golden dog', focus: 'entropy' },
  svcSpa: { src: '1596492784531-6e6eb5ea9993', alt: 'Fluffy white dog looking fresh and clean', focus: 'faces' },
  svcDaycare: { src: '1548199973-03cce0bbc87b', alt: 'Two small dogs running happily side by side', focus: 'entropy' },
  svcBoarding: { src: '1581888227599-779811939961', alt: 'Dog relaxing on a soft bean bag bed in a bright room', focus: 'entropy' },
  svcStore: { src: '1589924691995-400dc9ecc119', alt: 'Bowl of dry pet food on a wooden floor', focus: 'center' },
  svcVet: { src: '1576201836106-db1758fd1c97', alt: 'Golden puppy walking toward the camera', focus: 'center' },

  galWhiteDog: { src: '1534361960057-19889db9621e', alt: 'Fluffy white dog bounding across the grass', focus: 'entropy' },
  galEars: { src: '1588943211346-0908a1fb0b01', alt: 'Dog rolling in the grass with ears flying', focus: 'faces' },
  galCatDog: { src: '1623387641168-d9803ddd3f35', alt: 'Cat and border collie lying together on a lawn', focus: 'entropy' },
  galOrangeCat: { src: '1573865526739-10659fec78a5', alt: 'Orange cat lounging in the sunlight', focus: 'entropy' },
  galKitten: { src: '1494256997604-768d1f608cac', alt: 'Kitten peeking out from under a cosy blanket', focus: 'entropy' },
  galPuppy: { src: '1600804340584-c7db2eacf0bf', alt: 'Fluffy golden puppy sitting on the grass', focus: 'faces' },
  galOwner: { src: '1585071550721-fdb362ae2b8d', alt: 'Pet parent relaxing in the living room with two dogs', focus: 'entropy' },
  galFriends: { src: '1504595403659-9088ce801e29', alt: 'Two dogs side by side on a patterned rug', focus: 'faces' },

  prodTreats: { src: '1568640347023-a616a30bc3bd', alt: 'Bone-shaped dog biscuits on a pink background', focus: 'center' },
  prodFood: { src: '1597843786411-a7fa8ad44a95', alt: 'Trays of wet pet food', focus: 'center' },
  prodToy: { src: '1591946614720-90a587da4a36', alt: 'Golden retriever holding a plush toy', focus: 'faces' },
  prodApparel: { src: '1583511655857-d19b40a7a54e', alt: 'French bulldog wearing a yellow sweater', focus: 'faces' },
} satisfies Record<string, ImageAsset>;
