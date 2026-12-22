/**
 * Content and media for the cinematic video hero (the first section of the home page).
 * Video files live in public/video and are produced by scripts/encode-hero-video.sh.
 */

export interface HeroVideoSet {
  intro: { webm: string; mp4: string };
  loop: { webm: string; mp4: string };
  /** First frame, shown while the intro loads */
  poster: string;
  /** Last frame, shown for reduced motion or when autoplay is blocked */
  still: string;
}

export const cinematicHero = {
  eyebrow: 'Premium Pet Care Experience',
  /** Each entry is one line of the heading; the last word of the last line gets the handwritten accent */
  heading: ['Where Every', 'Pet Feels Loved.'],
  // Alternative: heading: ['Happy Pets,', 'Healthier Lives.'],
  description:
    'From professional grooming to relaxing spa treatments, we make every moment special for your furry companions.',
  primaryCta: { label: 'Explore Our Services', section: 'services' },
  secondaryCta: { label: 'Book an Appointment', section: 'book' },
  trust: 'Thoughtful care. Happy companions. Every day.',

  video: {
    /**
     * Where the loop file is entered after the intro ends, in seconds. The loop file is
     * [LOOP_START -> end] forward then [end -> LOOP_START] reversed, so this point (the end of the
     * forward half) is the frame right after the intro's last frame: the hand-over has no jump.
     */
    loopEntry: 5,
    fps: 24,
    /** 16:9 for landscape screens */
    desktop: {
      intro: { webm: '/video/pet-hero-intro.webm', mp4: '/video/pet-hero-intro.mp4' },
      loop: { webm: '/video/pet-hero-loop.webm', mp4: '/video/pet-hero-loop.mp4' },
      poster: '/video/pet-hero-poster.webp',
      still: '/video/pet-hero-still.webp',
    } satisfies HeroVideoSet,
    /** 4:5 crop centred on the dog, for portrait screens (phones, portrait tablets) */
    mobile: {
      intro: { webm: '/video/pet-hero-intro-mobile.webm', mp4: '/video/pet-hero-intro-mobile.mp4' },
      loop: { webm: '/video/pet-hero-loop-mobile.webm', mp4: '/video/pet-hero-loop-mobile.mp4' },
      poster: '/video/pet-hero-poster-mobile.webp',
      still: '/video/pet-hero-still-mobile.webp',
    } satisfies HeroVideoSet,
    /** Portrait screens get the mobile crop */
    mobileQuery: '(max-aspect-ratio: 1/1)',
  },
};
