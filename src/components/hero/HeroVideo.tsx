import { useEffect, useRef, useState } from 'react';
import { cinematicHero, type HeroVideoSet } from '@/data/cinematicHero';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/cn';

const { video: cfg } = cinematicHero;
/** Aim for the middle of the entry frame so float rounding can't land on the frame before it */
const ENTRY_TIME = cfg.loopEntry + 0.5 / cfg.fps;

const pickSet = (): HeroVideoSet =>
  typeof window !== 'undefined' && window.matchMedia(cfg.mobileQuery).matches ? cfg.mobile : cfg.desktop;

/** iOS needs the muted *attribute* (React only sets the property) before it allows autoplay */
const prime = (v: HTMLVideoElement | null) => {
  if (!v) return;
  v.muted = true;
  v.defaultMuted = true;
  v.setAttribute('muted', '');
};

/**
 * Decorative background video with a two-file playback sequence:
 *   1. intro  — the full clip (0s -> end), played once
 *   2. loop   — entered at its turnaround (end), then plays end -> 5s -> end -> 5s ... forever (native loop)
 * The loop file is only downloaded once the intro is playing, and is pre-positioned on the exact
 * frame that follows the intro's last frame, so the hand-over shows no jump and no black frame.
 * Playback pauses when the hero is off-screen; reduced motion shows a still image instead.
 */
export function HeroVideo({ className }: { className?: string }) {
  const reducedMotion = useReducedMotion();
  // Data saver or a 2G-class connection: show the still frame instead of downloading the clips
  const [lite] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    return Boolean(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType ?? '')));
  });
  const reduced = reducedMotion || lite;
  const [set] = useState(pickSet); // chosen once: resizing never triggers a second download
  const wrap = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLVideoElement>(null);
  const loop = useRef<HTMLVideoElement>(null);

  const phase = useRef<'intro' | 'loop'>('intro'); // a ref, so re-renders can never restart the intro
  const loopPositioned = useRef(false);
  const wantLoop = useRef(false);
  const inView = useRef(true);
  // The intro waits for the page's load event, so its megabytes don't compete with the code and styles
  // needed for the first paint (the preloaded poster shows meanwhile)
  const pageReady = useRef(typeof document !== 'undefined' && document.readyState === 'complete');

  const [loadLoop, setLoadLoop] = useState(false);
  const [showLoop, setShowLoop] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const current = () => (phase.current === 'loop' ? loop.current : intro.current);
  const shouldPlay = () => inView.current && pageReady.current;

  const play = (v: HTMLVideoElement | null) => {
    if (!v) return Promise.resolve();
    prime(v);
    return v.play().then(
      () => setBlocked(false),
      (err: DOMException) => { if (err.name === 'NotAllowedError') setBlocked(true); },
    );
  };

  const startLoop = () => {
    const l = loop.current;
    if (!l || !loopPositioned.current) return;
    if (!shouldPlay()) { setShowLoop(true); return; } // keep the paused frame; resume later
    play(l).then(() => {
      setShowLoop(true);
      intro.current?.pause();
    });
  };

  // Intro: start on mount, request the loop file once it plays, switch on 'ended'
  useEffect(() => {
    if (reduced) return;
    const v = intro.current;
    if (!v) return;
    prime(v);
    const onPlaying = () => setLoadLoop(true);
    const onEnded = () => {
      if (phase.current === 'loop') return;
      phase.current = 'loop';
      wantLoop.current = true;
      startLoop();
    };
    const kick = () => {
      pageReady.current = true;
      if (phase.current === 'intro' && shouldPlay()) play(v);
    };
    v.addEventListener('playing', onPlaying);
    v.addEventListener('ended', onEnded);
    if (pageReady.current) kick();
    else window.addEventListener('load', kick, { once: true });
    return () => {
      window.removeEventListener('load', kick);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('ended', onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Loop: attach sources lazily, then park it on the entry frame
  useEffect(() => {
    const l = loop.current;
    if (!loadLoop || !l) return;
    prime(l);
    const onMeta = () => { l.currentTime = ENTRY_TIME; };
    const onSeeked = () => {
      if (loopPositioned.current) return;
      loopPositioned.current = true;
      if (wantLoop.current) startLoop();
    };
    l.addEventListener('loadedmetadata', onMeta, { once: true });
    l.addEventListener('seeked', onSeeked);
    l.load();
    return () => {
      l.removeEventListener('loadedmetadata', onMeta);
      l.removeEventListener('seeked', onSeeked);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadLoop]);

  // Pause off-screen, resume when visible again
  useEffect(() => {
    if (reduced || !wrap.current) return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      const v = current();
      if (!v) return;
      if (shouldPlay()) { if (phase.current === 'intro' || showLoopRef.current) play(v); }
      else v.pause();
    });
    io.observe(wrap.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const showLoopRef = useRef(showLoop);
  showLoopRef.current = showLoop;

  // Autoplay refused: retry on the visitor's first interaction with the page
  useEffect(() => {
    if (!blocked) return;
    const retry = () => {
      if (phase.current === 'loop' && !showLoopRef.current) startLoop();
      else play(current());
    };
    const evs = ['pointerdown', 'keydown', 'touchstart'] as const;
    evs.forEach((e) => window.addEventListener(e, retry, { once: true, passive: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, retry));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocked]);

  // Landscape: keep the dog right of centre. Portrait (4:5 crop): centre on the dog's face across the whole clip
  const videoCls = 'absolute inset-0 h-full w-full object-cover object-[62%_50%] [@media(max-aspect-ratio:1/1)]:object-[42%_50%]';

  if (reduced) {
    return (
      <div ref={wrap} className={cn('absolute inset-0', className)}>
        <img src={set.still} alt="" className={videoCls} decoding="async" fetchPriority="high" />
      </div>
    );
  }

  return (
    <div ref={wrap} className={cn('absolute inset-0', className)}>
      {/* Loop sits underneath; the intro covers it until the hand-over */}
      <video ref={loop} className={videoCls} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture>
        {loadLoop && <source src={set.loop.webm} type='video/webm; codecs="vp9"' />}
        {loadLoop && <source src={set.loop.mp4} type="video/mp4" />}
      </video>
      <video
        ref={intro}
        className={cn(videoCls, 'transition-opacity duration-150', showLoop && 'opacity-0')}
        muted
        playsInline
        preload="metadata"
        poster={set.poster}
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
      >
        <source src={set.intro.webm} type='video/webm; codecs="vp9"' />
        <source src={set.intro.mp4} type="video/mp4" />
      </video>
      {/* Autoplay refused (e.g. low-power mode): show the finished shot instead of an empty room */}
      {blocked && <img src={set.still} alt="" className={videoCls} decoding="async" />}
    </div>
  );
}
