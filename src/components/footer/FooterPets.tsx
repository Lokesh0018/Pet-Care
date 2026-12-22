import type { CSSProperties } from 'react';
import { PawMark } from '@/components/common/PawMark';

/* Decorative, hand-drawn pets for the footer. All aria-hidden; idle motion is CSS
   (stopped by the global prefers-reduced-motion rule). Colours use the theme palette. */

const C = { espresso: '#2b1d12', walnut: '#6a4527', toffee: '#9a6a3c', wheat: '#f2dfba', wheatDeep: '#dfc08c', honey: '#e0a54f', coral: '#ef8a74', cream: '#fcf7ef' };

export function PeekingDog({ className, delay = 0 }: { className?: string; delay?: number }) {
  const d = { '--d': `${delay}s` } as CSSProperties;
  return (
    <svg viewBox="0 0 230 170" className={className} style={d} aria-hidden="true" focusable="false">
      <path className="pet-tail-wag" d="M176 170 C 186 150 200 138 214 120" stroke={C.toffee} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M58 170 C 60 128 160 128 162 170 Z" fill={C.toffee} />
      <g className="pet-ear-l"><path d="M66 50 C 38 48 24 82 32 120 C 36 136 56 134 62 118 C 70 98 78 68 66 50 Z" fill={C.walnut} /></g>
      <g className="pet-ear-r"><path d="M154 50 C 182 48 196 82 188 120 C 184 136 164 134 158 118 C 150 98 142 68 154 50 Z" fill={C.walnut} /></g>
      <ellipse cx="110" cy="92" rx="54" ry="50" fill={C.toffee} />
      <path d="M110 44 C 99 62 99 82 110 98 C 121 82 121 62 110 44 Z" fill={C.wheatDeep} opacity="0.55" />
      <ellipse cx="110" cy="117" rx="31" ry="22" fill={C.wheat} />
      <g className="pet-blink">
        <circle cx="87" cy="89" r="7" fill={C.espresso} />
        <circle cx="133" cy="89" r="7" fill={C.espresso} />
        <circle cx="89.5" cy="86.5" r="2.2" fill={C.cream} />
        <circle cx="135.5" cy="86.5" r="2.2" fill={C.cream} />
      </g>
      <path className="pet-tongue" d="M103 125 Q 103 142 110 142 Q 117 142 117 125 Z" fill={C.coral} />
      <path d="M100 106 Q 110 100 120 106 Q 118 116 110 117 Q 102 116 100 106 Z" fill={C.espresso} />
      <path d="M110 117 V 123 M110 123 Q 102 131 95 125 M110 123 Q 118 131 125 125" stroke={C.espresso} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <g fill={C.wheat}>
        <ellipse cx="72" cy="164" rx="21" ry="11" />
        <ellipse cx="148" cy="164" rx="21" ry="11" />
      </g>
      <g stroke={C.wheatDeep} strokeWidth="2.4" strokeLinecap="round">
        <path d="M66 158 V 165 M78 158 V 165 M142 158 V 165 M154 158 V 165" />
      </g>
    </svg>
  );
}

export function PeekingCat({ className, delay = 0 }: { className?: string; delay?: number }) {
  const d = { '--d': `${delay}s` } as CSSProperties;
  return (
    <svg viewBox="0 0 210 170" className={className} style={d} aria-hidden="true" focusable="false">
      <path className="pet-tail-curl" d="M28 170 C 8 160 2 132 16 112 C 24 101 14 92 8 98" stroke={C.honey} strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M62 170 C 64 136 146 136 148 170 Z" fill={C.honey} />
      <g className="pet-ear-l">
        <path d="M56 80 L 62 20 L 100 52 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M64 68 L 66 36 L 89 54 Z" fill={C.coral} opacity="0.75" />
      </g>
      <g className="pet-ear-r">
        <path d="M154 80 L 148 20 L 110 52 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M146 68 L 144 36 L 121 54 Z" fill={C.coral} opacity="0.75" />
      </g>
      <ellipse cx="105" cy="98" rx="53" ry="46" fill={C.honey} />
      <path d="M105 54 V 68 M92 56 L 95 68 M118 56 L 115 68" stroke={C.toffee} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="105" cy="116" rx="27" ry="17" fill={C.wheat} />
      <g className="pet-blink">
        <ellipse cx="83" cy="94" rx="7.5" ry="9" fill={C.espresso} />
        <ellipse cx="127" cy="94" rx="7.5" ry="9" fill={C.espresso} />
        <circle cx="85.5" cy="90.5" r="2.3" fill={C.cream} />
        <circle cx="129.5" cy="90.5" r="2.3" fill={C.cream} />
      </g>
      <path d="M99 108 L 111 108 L 105 115 Z" fill={C.coral} strokeLinejoin="round" />
      <path d="M105 115 Q 99 123 92 118 M105 115 Q 111 123 118 118" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <g stroke={C.cream} strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round">
        <path d="M80 112 L 44 104 M80 118 L 44 120 M130 112 L 166 104 M130 118 L 166 120" />
      </g>
      <g fill={C.wheat}>
        <ellipse cx="76" cy="164" rx="18" ry="10" />
        <ellipse cx="134" cy="164" rx="18" ry="10" />
      </g>
      <g stroke={C.wheatDeep} strokeWidth="2.2" strokeLinecap="round">
        <path d="M71 159 V 165 M81 159 V 165 M129 159 V 165 M139 159 V 165" />
      </g>
    </svg>
  );
}

/* Side-view walkers (facing right). Legs swing in diagonal pairs (leg-a / leg-b). */
export function WalkingDog({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 84" className={className} aria-hidden="true" focusable="false" overflow="visible">
      <g className="walk-bob">
        <path className="pet-tail-side" d="M30 40 C 20 34 15 24 19 13" stroke={C.toffee} strokeWidth="6" strokeLinecap="round" fill="none" />
        <rect className="leg-b" x="34" y="46" width="8" height="35" rx="4" fill={C.walnut} />
        <rect className="leg-a" x="86" y="46" width="8" height="35" rx="4" fill={C.walnut} />
        <rect x="26" y="29" width="76" height="28" rx="14" fill={C.toffee} />
        <ellipse cx="62" cy="52" rx="24" ry="5" fill={C.wheat} opacity="0.55" />
        <rect className="leg-a" x="42" y="46" width="8" height="35" rx="4" fill={C.toffee} />
        <rect className="leg-b" x="93" y="46" width="8" height="35" rx="4" fill={C.toffee} />
        <path d="M95 33 L 99 45" stroke={C.honey} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="105" cy="25" r="15" fill={C.toffee} />
        <ellipse cx="118" cy="30" rx="9.5" ry="7" fill={C.wheat} />
        <circle cx="126.5" cy="27" r="3.3" fill={C.espresso} />
        <path d="M117 35 Q 121 38 125 35" stroke={C.espresso} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="109" cy="21" r="2.5" fill={C.espresso} />
        <path className="pet-ear-side" d="M99 12 C 90 14 88 29 92 37 C 97 35 101 25 99 12 Z" fill={C.walnut} />
      </g>
    </svg>
  );
}

export function WalkingCat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 84" className={className} aria-hidden="true" focusable="false" overflow="visible">
      <g className="walk-bob">
        <path className="pet-tail-sway" d="M32 45 C 16 42 9 26 16 9" stroke={C.honey} strokeWidth="6" strokeLinecap="round" fill="none" />
        <rect className="leg-b" x="36" y="52" width="7" height="29" rx="3.5" fill="#c4883c" />
        <rect className="leg-a" x="84" y="52" width="7" height="29" rx="3.5" fill="#c4883c" />
        <rect x="28" y="37" width="72" height="23" rx="11.5" fill={C.honey} />
        <path d="M48 37 v 8 M58 37 v 9 M68 37 v 8" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" />
        <rect className="leg-a" x="43" y="52" width="7" height="29" rx="3.5" fill={C.honey} />
        <rect className="leg-b" x="90" y="52" width="7" height="29" rx="3.5" fill={C.honey} />
        <path d="M93 26 L 95 11 L 102 22 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M104 21 L 110 8 L 114 24 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M106 20 L 109.5 13 L 111.5 21 Z" fill={C.coral} opacity="0.8" />
        <circle cx="103" cy="34" r="14" fill={C.honey} />
        <ellipse cx="114" cy="39" rx="6.5" ry="4.5" fill={C.wheat} />
        <ellipse cx="109" cy="31" rx="2.2" ry="2.9" fill={C.espresso} />
        <path d="M117 36 l 3.4 0 l -1.7 2.4 Z" fill={C.coral} />
        <path d="M115 40 L 129 37 M115 42 L 129 44" stroke={C.cream} strokeOpacity="0.8" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A trail of paw prints that "walks" across the footer, one step at a time. */
export function PawTrail({ className, steps = 16, top = 30, amp = 10, delay = 0, reverse = false }: { className?: string; steps?: number; top?: number; amp?: number; delay?: number; reverse?: boolean }) {
  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: steps }, (_, i) => {
        const x = 2 + (i * 96) / (steps - 1);
        const y = top + amp * Math.sin(i * 0.55) + (i % 2 ? -2.2 : 2.2);
        const angle = (reverse ? -90 : 90) + Math.cos(i * 0.55) * 18;
        return (
          <span
            key={i}
            className="paw-step absolute"
            style={{ left: `${reverse ? 100 - x : x}%`, top: `${y}%`, rotate: `${angle}deg`, animationDelay: `${delay + i * 0.42}s` }}
          >
            <PawMark className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
        );
      })}
    </div>
  );
}
