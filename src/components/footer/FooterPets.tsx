import type { CSSProperties } from 'react';

/* Hand-drawn pet & scene artwork for the footer. Everything here is decorative (aria-hidden);
   idle motion is CSS (see "Footer: pets & night scene" in index.css), stopped by prefers-reduced-motion. */

export const C = {
  espresso: '#2b1d12', walnut: '#6a4527', toffee: '#9a6a3c', wheat: '#f2dfba', wheatDeep: '#dfc08c',
  honey: '#e0a54f', coral: '#ef8a74', cream: '#fcf7ef',
  // night-scene silhouettes (a few steps lighter than the espresso sky)
  hill: '#37261a', ground: '#1d130b', bark: '#4a3322', leaf: '#4a3524', leafLight: '#58402a', roof: '#5c4029',
};

const svgProps = { 'aria-hidden': true, focusable: false } as const;

/* ---------------- Peeking pets (front view, paws on the ledge) ---------------- */

export function PeekingDog({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 230 170" className={className} style={{ '--d': `${delay}s` } as CSSProperties} {...svgProps}>
      <path className="pet-tail-wag" d="M176 170 C 186 150 200 138 214 120" stroke={C.toffee} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M58 170 C 60 128 160 128 162 170 Z" fill={C.toffee} />
      <g className="pet-ear-l"><path d="M66 50 C 38 48 24 82 32 120 C 36 136 56 134 62 118 C 70 98 78 68 66 50 Z" fill={C.walnut} /></g>
      <g className="pet-ear-r"><path d="M154 50 C 182 48 196 82 188 120 C 184 136 164 134 158 118 C 150 98 142 68 154 50 Z" fill={C.walnut} /></g>
      <ellipse cx="110" cy="92" rx="54" ry="50" fill={C.toffee} />
      <path d="M110 44 C 99 62 99 82 110 98 C 121 82 121 62 110 44 Z" fill={C.wheatDeep} opacity="0.55" />
      <g className="pet-brows"><path d="M77 73 Q 87 67 97 73 M123 73 Q 133 67 143 73" stroke={C.walnut} strokeWidth="3.4" strokeLinecap="round" fill="none" /></g>
      <ellipse cx="110" cy="117" rx="31" ry="22" fill={C.wheat} />
      <g className="pet-blush" fill={C.coral}><ellipse cx="70" cy="108" rx="9" ry="5.5" /><ellipse cx="150" cy="108" rx="9" ry="5.5" /></g>
      <g className="pet-blink">
        <g className="eyes-open">
          <circle cx="87" cy="89" r="9.5" fill={C.cream} />
          <circle cx="133" cy="89" r="9.5" fill={C.cream} />
          <g data-pupil><circle cx="87" cy="90" r="6" fill={C.espresso} /><circle cx="89.2" cy="87.4" r="2" fill={C.cream} /></g>
          <g data-pupil><circle cx="133" cy="90" r="6" fill={C.espresso} /><circle cx="135.2" cy="87.4" r="2" fill={C.cream} /></g>
        </g>
      </g>
      <path className="eyes-happy" d="M78 92 Q 87 81 96 92 M124 92 Q 133 81 142 92" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path className="pet-tongue" d="M103 125 Q 103 142 110 142 Q 117 142 117 125 Z" fill={C.coral} />
      <path d="M100 106 Q 110 100 120 106 Q 118 116 110 117 Q 102 116 100 106 Z" fill={C.espresso} />
      <ellipse cx="106" cy="105.5" rx="3.2" ry="1.6" fill={C.cream} opacity="0.45" />
      <path d="M110 117 V 123 M110 123 Q 102 131 95 125 M110 123 Q 118 131 125 125" stroke={C.espresso} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <g fill={C.wheat}><ellipse cx="72" cy="164" rx="21" ry="11" /><ellipse cx="148" cy="164" rx="21" ry="11" /></g>
      <path d="M66 158 V 165 M78 158 V 165 M142 158 V 165 M154 158 V 165" stroke={C.wheatDeep} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function PeekingCat({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 210 170" className={className} style={{ '--d': `${delay}s` } as CSSProperties} {...svgProps}>
      <path className="pet-tail-curl" d="M28 170 C 8 160 2 132 16 112 C 24 101 14 92 8 98" stroke={C.honey} strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M62 170 C 64 136 146 136 148 170 Z" fill={C.honey} />
      <g className="pet-ear-l"><path d="M56 80 L 62 20 L 100 52 Z" fill={C.honey} strokeLinejoin="round" /><path d="M64 68 L 66 36 L 89 54 Z" fill={C.coral} opacity="0.75" /></g>
      <g className="pet-ear-r"><path d="M154 80 L 148 20 L 110 52 Z" fill={C.honey} strokeLinejoin="round" /><path d="M146 68 L 144 36 L 121 54 Z" fill={C.coral} opacity="0.75" /></g>
      <ellipse cx="105" cy="98" rx="53" ry="46" fill={C.honey} />
      <path d="M105 54 V 68 M92 56 L 95 68 M118 56 L 115 68" stroke={C.toffee} strokeWidth="4" strokeLinecap="round" />
      <path d="M54 92 L 64 94 M54 100 L 63 100 M156 92 L 146 94 M156 100 L 147 100" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="105" cy="117" rx="27" ry="17" fill={C.wheat} />
      <g className="pet-blush" fill={C.coral}><ellipse cx="70" cy="112" rx="8" ry="5" /><ellipse cx="140" cy="112" rx="8" ry="5" /></g>
      <g className="pet-blink">
        <g className="eyes-open">
          <ellipse cx="83" cy="94" rx="10" ry="11" fill="#eef0c4" />
          <ellipse cx="127" cy="94" rx="10" ry="11" fill="#eef0c4" />
          <g data-pupil><ellipse cx="83" cy="95" rx="3.6" ry="8" fill={C.espresso} /><circle cx="85.4" cy="90.5" r="1.8" fill={C.cream} /></g>
          <g data-pupil><ellipse cx="127" cy="95" rx="3.6" ry="8" fill={C.espresso} /><circle cx="129.4" cy="90.5" r="1.8" fill={C.cream} /></g>
        </g>
      </g>
      <path className="eyes-happy" d="M73 97 Q 83 86 93 97 M117 97 Q 127 86 137 97" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M99 108 L 111 108 L 105 115 Z" fill={C.coral} strokeLinejoin="round" />
      <path d="M105 115 Q 99 123 92 118 M105 115 Q 111 123 118 118" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <g className="pet-whiskers" stroke={C.cream} strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round">
        <path d="M80 112 L 42 103 M80 118 L 42 121 M130 112 L 168 103 M130 118 L 168 121" />
      </g>
      <g fill={C.wheat}><ellipse cx="76" cy="164" rx="18" ry="10" /><ellipse cx="134" cy="164" rx="18" ry="10" /></g>
      <path d="M71 159 V 165 M81 159 V 165 M129 159 V 165 M139 159 V 165" stroke={C.wheatDeep} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- Walkers (side view, facing right) ---------------- */

function Leg({ cls, x, y, h, w, fill, paw }: { cls: string; x: number; y: number; h: number; w: number; fill: string; paw: string }) {
  return (
    <g className={cls}>
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={fill} />
      <ellipse cx={x + w / 2 + 0.8} cy={y + h + 0.6} rx={w * 0.68} ry={w * 0.36} fill={paw} />
    </g>
  );
}

export function WalkingDog({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 90" className={className} overflow="visible" {...svgProps}>
      <g className="walk-bob">
        <path className="pet-tail-side" d="M34 40 C 24 34 19 24 23 13" stroke={C.toffee} strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Leg cls="leg-b" x={38} y={48} w={9} h={32} fill={C.walnut} paw="#c9a774" />
        <Leg cls="leg-a" x={90} y={48} w={9} h={32} fill={C.walnut} paw="#c9a774" />
        <path d="M30 42 C 30 31 39 27 51 27 L 94 27 C 106 27 113 34 113 44 C 113 55 105 60 94 60 L 47 60 C 37 60 30 53 30 42 Z" fill={C.toffee} />
        <path d="M52 28 C 62 24 78 24 86 29 C 78 36 60 36 52 28 Z" fill={C.walnut} opacity="0.55" />
        <path d="M48 56 C 60 62 84 62 98 56" stroke={C.wheat} strokeWidth="5" strokeLinecap="round" opacity="0.6" fill="none" />
        <Leg cls="leg-a" x={46} y={48} w={9} h={32} fill={C.toffee} paw={C.wheat} />
        <Leg cls="leg-b" x={98} y={48} w={9} h={32} fill={C.toffee} paw={C.wheat} />
        <path d="M101 31 L 106 44" stroke={C.honey} strokeWidth="5" strokeLinecap="round" />
        <circle cx="105.5" cy="48" r="2.6" fill={C.honey} />
        <circle cx="114" cy="25" r="15.5" fill={C.toffee} />
        <path d="M120 22 C 130 20 137 25 137 31 C 137 37 130 39 122 38 Z" fill={C.wheat} />
        <ellipse cx="136" cy="27.5" rx="3.6" ry="3" fill={C.espresso} />
        <path className="pet-tongue" d="M124 37.5 Q 126 46 130.5 43.5 Q 131 39 128.5 37.5 Z" fill={C.coral} />
        <circle cx="118" cy="20" r="2.8" fill={C.espresso} />
        <circle cx="118.9" cy="19" r="0.9" fill={C.cream} />
        <path className="pet-ear-side" d="M107 11 C 98 12 95 27 99 37 C 105 36 109 26 107 11 Z" fill={C.walnut} />
      </g>
    </svg>
  );
}

export function WalkingCat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 90" className={className} overflow="visible" {...svgProps}>
      <g className="walk-bob">
        <path className="pet-tail-sway" d="M38 48 C 22 46 15 32 21 18 C 24 11 31 10 31 16" stroke={C.honey} strokeWidth="6" strokeLinecap="round" fill="none" />
        <Leg cls="leg-b" x={42} y={56} w={7.5} h={25} fill="#c4883c" paw={C.wheatDeep} />
        <Leg cls="leg-a" x={88} y={56} w={7.5} h={25} fill="#c4883c" paw={C.wheatDeep} />
        <path d="M36 50 C 36 42 43 38 54 38 L 92 38 C 102 38 107 44 107 52 C 107 60 101 64 92 64 L 48 64 C 40 64 36 58 36 50 Z" fill={C.honey} />
        <path d="M56 39 C 58 44 58 47 56 50 M66 38.5 C 68 44 68 48 66 51 M76 39 C 78 44 78 47 76 50" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M52 61 C 64 66 82 66 96 61" stroke={C.wheat} strokeWidth="4" strokeLinecap="round" opacity="0.7" fill="none" />
        <Leg cls="leg-a" x={50} y={56} w={7.5} h={25} fill={C.honey} paw={C.wheat} />
        <Leg cls="leg-b" x={96} y={56} w={7.5} h={25} fill={C.honey} paw={C.wheat} />
        <path d="M98 30 L 100 14 L 108 25 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M110 24 L 117 11 L 121 27 Z" fill={C.honey} strokeLinejoin="round" />
        <path d="M112 23 L 116.5 15 L 118.5 24 Z" fill={C.coral} opacity="0.8" />
        <circle cx="110" cy="38" r="15" fill={C.honey} />
        <ellipse cx="121" cy="43" rx="7" ry="5" fill={C.wheat} />
        <ellipse cx="116" cy="35" rx="2.4" ry="3.1" fill={C.espresso} />
        <circle cx="116.8" cy="33.8" r="0.8" fill={C.cream} />
        <path d="M125.5 39.5 l 3.6 0 l -1.8 2.5 Z" fill={C.coral} />
        <path d="M123 44 L 138 41 M123 46 L 138 48" stroke={C.cream} strokeOpacity="0.8" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Ball({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...svgProps}>
      <circle cx="10" cy="10" r="9" fill={C.coral} />
      <path d="M2.5 6.5 C 8 9.5 12 9.5 17.5 6.5 M2.5 13.5 C 8 10.5 12 10.5 17.5 13.5" stroke={C.cream} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ---------------- Scene props ---------------- */

export function Tree({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 110" className={className} {...svgProps}>
      <path d="M40 110 L 42 56 L 48 56 L 51 110 Z" fill={C.bark} />
      <path d="M43 72 C 36 64 30 60 24 54 M47 66 C 54 60 60 58 66 52" stroke={C.bark} strokeWidth="4" strokeLinecap="round" fill="none" />
      <g className="sway" style={{ '--t': '6s' } as CSSProperties}>
        <circle cx="45" cy="40" r="26" fill={C.leaf} />
        <circle cx="24" cy="52" r="17" fill={C.leaf} />
        <circle cx="66" cy="50" r="18" fill={C.leaf} />
        <circle cx="46" cy="20" r="17" fill={C.leafLight} />
        <circle cx="30" cy="32" r="12" fill={C.leafLight} />
        <circle cx="62" cy="30" r="12" fill={C.leafLight} />
      </g>
    </svg>
  );
}

export function Kennel({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 84" className={className} {...svgProps}>
      <path d="M12 84 L 12 38 L 48 12 L 84 38 L 84 84 Z" fill={C.bark} />
      <path d="M6 42 L 48 8 L 90 42" stroke={C.roof} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M34 84 L 34 58 A 14 14 0 0 1 62 58 L 62 84 Z" fill="#1a110a" />
      <ellipse cx="48" cy="80" rx="12" ry="4" fill={C.honey} opacity="0.18" />
      <g fill={C.honey}>
        <rect x="42" y="33" width="12" height="4" rx="2" />
        <circle cx="42" cy="33.6" r="2.4" /><circle cx="42" cy="36.6" r="2.4" />
        <circle cx="54" cy="33.6" r="2.4" /><circle cx="54" cy="36.6" r="2.4" />
      </g>
    </svg>
  );
}

export function Butterfly({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 16" className={className} {...svgProps}>
      <path className="wing-l" d="M10 8 C 6 0 0 2 2 8 C 0 13 6 15 10 9 Z" fill={C.honey} />
      <path className="wing-r" d="M10 8 C 14 0 20 2 18 8 C 20 13 14 15 10 9 Z" fill={C.wheatDeep} />
      <path d="M10 4 V 12" stroke={C.espresso} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Tuft({ className, flower }: { className?: string; flower?: string }) {
  return (
    <svg viewBox="0 0 18 16" className={className} {...svgProps}>
      <path d="M2 16 Q 2 10 4 6 M6 16 Q 6 8 7 3 M10 16 Q 11 10 13 7 M14 16 Q 15 12 17 10" stroke="#46321f" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {flower && (
        <g className="sway" style={{ '--t': '3.4s' } as CSSProperties}>
          <path d="M9 16 L 9 4" stroke="#4a3624" strokeWidth="1.4" />
          <circle cx="9" cy="3.5" r="2.8" fill={flower} />
          <circle cx="9" cy="3.5" r="1" fill={C.cream} />
        </g>
      )}
    </svg>
  );
}
