import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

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
      <g className="pet-tail-wag">
        <path d="M176 170 C 185 151 197 139 209 124" stroke={C.toffee} strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M204 130.5 C 205.8 128.2 207.4 126 209 124" stroke={C.wheat} strokeWidth="13" strokeLinecap="round" fill="none" />
      </g>
      {/* chest, collar and tag */}
      <g className="pet-breathe">
        <path d="M58 170 C 60 128 160 128 162 170 Z" fill={C.toffee} />
        <path d="M86 170 C 88 151 99 142 110 142 C 121 142 132 151 134 170 Z" fill={C.wheat} />
        <path d="M82 142 C 95 151 125 151 138 142" stroke={C.honey} strokeWidth="6" strokeLinecap="round" fill="none" />
        <g className="pet-tag">
          <circle cx="110" cy="155" r="6.5" fill={C.honey} />
          <circle cx="110" cy="155" r="3.2" fill="#c98d3c" />
        </g>
      </g>
      {/* head: follows the pointer (data-head), idles (data-tilt), reacts to petting (data-nuzzle) */}
      <g data-head>
        <g data-tilt>
          <g data-nuzzle className="pet-head-breathe">
            <g className="pet-ear-l">
              <path d="M66 50 C 38 48 24 82 32 120 C 36 136 56 134 62 118 C 70 98 78 68 66 50 Z" fill={C.walnut} />
              <path d="M56 62 C 44 78 41 100 45 120" stroke="#55371e" strokeWidth="3" strokeLinecap="round" opacity="0.55" fill="none" />
            </g>
            <g className="pet-ear-r">
              <path d="M154 50 C 182 48 196 82 188 120 C 184 136 164 134 158 118 C 150 98 142 68 154 50 Z" fill={C.walnut} />
              <path d="M164 62 C 176 78 179 100 175 120" stroke="#55371e" strokeWidth="3" strokeLinecap="round" opacity="0.55" fill="none" />
            </g>
            <ellipse cx="110" cy="92" rx="54" ry="50" fill={C.toffee} />
            <ellipse cx="88" cy="62" rx="17" ry="8" fill={C.cream} opacity="0.12" transform="rotate(-24 88 62)" />
            <path d="M110 44 C 101 62 100 84 104 100 L 116 100 C 120 84 119 62 110 44 Z" fill={C.wheat} opacity="0.9" />
            <g className="pet-brows">
              <path d="M77 73 Q 87 67 97 73 M123 73 Q 133 67 143 73" stroke={C.walnut} strokeWidth="3.4" strokeLinecap="round" fill="none" />
            </g>
            <ellipse cx="110" cy="117" rx="31" ry="22" fill={C.wheat} />
            <g fill="#b98e5c">
              <circle cx="92" cy="115" r="1.3" /><circle cx="96" cy="120.5" r="1.3" /><circle cx="90.5" cy="121" r="1.1" />
              <circle cx="128" cy="115" r="1.3" /><circle cx="124" cy="120.5" r="1.3" /><circle cx="129.5" cy="121" r="1.1" />
            </g>
            <g className="pet-blush" fill={C.coral}>
              <ellipse cx="70" cy="108" rx="9" ry="5.5" />
              <ellipse cx="150" cy="108" rx="9" ry="5.5" />
            </g>
            <g className="pet-blink">
              <g className="eyes-open">
                <circle cx="87" cy="89" r="9.5" fill={C.cream} />
                <circle cx="133" cy="89" r="9.5" fill={C.cream} />
                <g data-pupil>
                  <circle cx="87" cy="90" r="6.6" fill={C.walnut} />
                  <circle cx="87" cy="90" r="4.2" fill={C.espresso} />
                  <circle cx="89.6" cy="87.2" r="2" fill={C.cream} />
                  <circle cx="84.8" cy="92.6" r="0.9" fill={C.cream} opacity="0.8" />
                </g>
                <g data-pupil>
                  <circle cx="133" cy="90" r="6.6" fill={C.walnut} />
                  <circle cx="133" cy="90" r="4.2" fill={C.espresso} />
                  <circle cx="135.6" cy="87.2" r="2" fill={C.cream} />
                  <circle cx="130.8" cy="92.6" r="0.9" fill={C.cream} opacity="0.8" />
                </g>
              </g>
            </g>
            <path className="eyes-happy" d="M78 92 Q 87 81 96 92 M124 92 Q 133 81 142 92" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <g className="pet-tongue">
              <path d="M103 125 Q 103 142 110 142 Q 117 142 117 125 Z" fill={C.coral} />
              <path d="M110 128 V 137" stroke="#d0705a" strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <g data-nose>
              <path d="M100 106 Q 110 100 120 106 Q 118 116 110 117 Q 102 116 100 106 Z" fill={C.espresso} />
              <ellipse cx="106" cy="105.5" rx="3.2" ry="1.6" fill={C.cream} opacity="0.45" />
            </g>
            <path d="M110 117 V 123 M110 123 Q 102 131 95 125 M110 123 Q 118 131 125 125" stroke={C.espresso} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </g>
        </g>
      </g>
      {/* paws on the ledge: data-paw idles, data-paw-tap reacts to petting */}
      {[72, 148].map((x) => (
        <g key={x} data-paw>
          <g data-paw-tap>
            <ellipse cx={x} cy="164" rx="21" ry="11" fill={C.wheat} />
            <path d={`M${x - 6} 158 V 165 M${x + 6} 158 V 165`} stroke={C.wheatDeep} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function PeekingCat({ className, delay = 0 }: { className?: string; delay?: number }) {
  const tail = 'M28 170 C 8 160 2 132 16 112 C 24 101 14 92 8 98';
  return (
    <svg viewBox="0 0 210 170" className={className} style={{ '--d': `${delay}s` } as CSSProperties} {...svgProps}>
      <g className="pet-tail-curl">
        <path d={tail} stroke={C.honey} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d={tail} stroke={C.toffee} strokeWidth="12.2" strokeDasharray="7 11" strokeDashoffset="-4" fill="none" />
      </g>
      {/* chest fluff, collar and bell */}
      <g className="pet-breathe">
        <path d="M62 170 C 64 136 146 136 148 170 Z" fill={C.honey} />
        <path d="M86 170 C 87 162 89 156 92 153 L 96 156 L 100 150 L 105 155 L 110 150 L 114 156 L 118 153 C 121 156 123 162 124 170 Z" fill={C.wheat} />
        <path d="M80 145 C 92 153 118 153 130 145" stroke={C.coral} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <g className="pet-bell">
          <circle cx="105" cy="157" r="6" fill={C.honey} />
          <path d="M101 158.5 H 109 M105 158.5 V 162" stroke="#a8742c" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="103" cy="155" r="1.4" fill={C.cream} opacity="0.7" />
        </g>
      </g>
      <g data-head>
        <g data-tilt>
          <g data-nuzzle className="pet-head-breathe">
            <g className="pet-ear-l">
              <path d="M56 80 L 62 20 L 100 52 Z" fill={C.honey} strokeLinejoin="round" />
              <path d="M64 68 L 66 36 L 89 54 Z" fill={C.coral} opacity="0.75" />
              <path d="M68 60 L 74 52 M70 66 L 78 59 M73 71 L 81 65" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            </g>
            <g className="pet-ear-r">
              <path d="M154 80 L 148 20 L 110 52 Z" fill={C.honey} strokeLinejoin="round" />
              <path d="M146 68 L 144 36 L 121 54 Z" fill={C.coral} opacity="0.75" />
              <path d="M142 60 L 136 52 M140 66 L 132 59 M137 71 L 129 65" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            </g>
            {/* fluffy cheeks */}
            <path d="M58 94 L 45 106 L 56 108 L 47 119 L 66 117 Z" fill={C.honey} strokeLinejoin="round" />
            <path d="M152 94 L 165 106 L 154 108 L 163 119 L 144 117 Z" fill={C.honey} strokeLinejoin="round" />
            <ellipse cx="105" cy="98" rx="53" ry="46" fill={C.honey} />
            <ellipse cx="84" cy="66" rx="15" ry="7" fill={C.cream} opacity="0.14" transform="rotate(-20 84 66)" />
            {/* tabby "M" and cheek stripes */}
            <path d="M89 71 L 95 59 L 105 69 L 115 59 L 121 71 M105 52 V 62" stroke={C.toffee} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M54 92 L 64 94 M54 100 L 63 100 M156 92 L 146 94 M156 100 L 147 100" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="105" cy="117" rx="27" ry="17" fill={C.wheat} />
            <g fill="#c99a5a">
              <circle cx="92" cy="116" r="1.2" /><circle cx="94" cy="121" r="1.2" />
              <circle cx="118" cy="116" r="1.2" /><circle cx="116" cy="121" r="1.2" />
            </g>
            <g className="pet-blush" fill={C.coral}>
              <ellipse cx="70" cy="112" rx="8" ry="5" />
              <ellipse cx="140" cy="112" rx="8" ry="5" />
            </g>
            <g className="pet-blink">
              <g className="eyes-open">
                {[83, 127].map((x) => (
                  <g key={x}>
                    <ellipse cx={x} cy="94" rx="10" ry="11" fill="#cdd67a" stroke={C.espresso} strokeWidth="1.6" />
                    <ellipse cx={x} cy="95" rx="6.5" ry="7.5" fill="#e8ec9f" opacity="0.85" />
                    <g data-pupil>
                      <ellipse className="cat-pupil" cx={x} cy="95" rx="3.4" ry="8.2" fill={C.espresso} />
                      <circle cx={x + 2.6} cy="90" r="1.9" fill={C.cream} />
                      <circle cx={x - 2.4} cy="99" r="0.9" fill={C.cream} opacity="0.8" />
                    </g>
                  </g>
                ))}
              </g>
            </g>
            <path className="eyes-happy" d="M73 97 Q 83 86 93 97 M117 97 Q 127 86 137 97" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <g data-nose>
              <path d="M99 108 L 111 108 L 105 115 Z" fill={C.coral} strokeLinejoin="round" />
              <ellipse cx="103" cy="109.4" rx="2" ry="0.9" fill={C.cream} opacity="0.5" />
            </g>
            <path d="M105 115 Q 99 123 92 118 M105 115 Q 111 123 118 118" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <g className="pet-whiskers" stroke={C.cream} strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round">
              <path d="M80 112 L 42 103 M80 116 L 40 114 M80 120 L 44 126 M130 112 L 168 103 M130 116 L 170 114 M130 120 L 166 126" />
            </g>
          </g>
        </g>
      </g>
      {[76, 134].map((x) => (
        <g key={x} data-paw>
          <g data-paw-tap>
            <ellipse cx={x} cy="164" rx="18" ry="10" fill={C.wheat} />
            <path d={`M${x - 5} 159 V 165 M${x + 5} 159 V 165`} stroke={C.wheatDeep} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Walkers (side view, facing right) ---------------- */

type Pt = readonly [number, number];
const origin = ([x, y]: Pt): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

/**
 * A two-part leg: the upper part swings from the hip, the lower part folds at the knee while the paw is
 * lifted. Phase "w-a" / "w-b" pairs the legs diagonally; --step on an ancestor sets the gait speed.
 */
function Limb({ hip, knee, foot, phase, rear, upper, lower, paw, w }: {
  hip: Pt; knee: Pt; foot: Pt; phase: 'w-a' | 'w-b'; rear?: boolean; upper: string; lower: string; paw: string; w: number;
}) {
  return (
    <g className={`w-part w-hip ${phase}`} style={origin(hip)}>
      <path d={`M${hip[0]} ${hip[1]} L ${knee[0]} ${knee[1]}`} stroke={upper} strokeWidth={rear ? w * 1.3 : w} strokeLinecap="round" />
      <g className={cn('w-part w-knee', rear && 'w-hock')} style={origin(knee)}>
        <path d={`M${knee[0]} ${knee[1]} L ${foot[0]} ${foot[1]}`} stroke={lower} strokeWidth={w * 0.82} strokeLinecap="round" />
        <ellipse cx={foot[0] + 2.4} cy={foot[1] + 1.6} rx={w * 0.7} ry={w * 0.38} fill={paw} />
        <path d={`M${foot[0] + 3.2} ${foot[1] + 0.6} v 2 M${foot[0] + 5.4} ${foot[1] + 0.8} v 1.8`} stroke={upper} strokeOpacity="0.35" strokeWidth="0.7" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Side-on beagle mid-trot (faces right). Jointed legs, nodding head, flopping ear, wagging tail. */
export function WalkingDog({ className }: { className?: string }) {
  const far = { upper: '#7d532e', lower: '#bf9d6a', paw: '#b39062', w: 7.6 } as const;
  const near = { upper: C.toffee, lower: C.wheat, paw: C.cream, w: 7.6 } as const;
  return (
    <svg viewBox="0 0 150 100" className={className} overflow="visible" {...svgProps}>
      <ellipse className="w-shadow" cx="78" cy="97.6" rx="40" ry="3" fill="#000" opacity="0.3" />
      <g className="walk-bob">
        {/* far side */}
        <Limb {...far} phase="w-a" rear hip={[58, 50]} knee={[54, 73]} foot={[57, 93]} />
        <Limb {...far} phase="w-b" hip={[92, 50]} knee={[93, 73]} foot={[93, 93]} />
        <g className="w-part w-tail" style={origin([47, 41])}>
          <path d="M47 41 C 38 36 33 27 35 16" stroke={C.toffee} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M35.4 20.5 C 35 18.5 34.9 17 35 16" stroke={C.wheat} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        </g>
        {/* body */}
        <path d="M44 46 C 44 36 52 32 64 32 L 92 31 C 103 30 110 36 110 45 C 110 55 104 61 96 62 C 88 63 82 59 74 59 C 64 59 58 63 52 62 C 46 61 44 54 44 46 Z" fill={C.toffee} />
        <ellipse cx="55" cy="49" rx="10" ry="11" fill={C.walnut} opacity="0.2" />
        <path d="M58 32.5 C 68 28 86 28 95 31.5 C 93 40 82 44 72 43 C 64 42 59 38 58 32.5 Z" fill={C.walnut} />
        <path d="M62 35 C 70 37 80 37 89 34" stroke="#5a3a20" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" fill="none" />
        <path d="M52 62 C 58 63 64 59 74 59 C 82 59 88 63 96 62 C 90 58 82 55.5 74 55.5 C 64 55.5 57 58 52 62 Z" fill={C.wheat} opacity="0.5" />
        <path d="M102 40 C 110 44 112 54 106 60 C 101 62 97 59 97 54 C 97 48 99 43 102 40 Z" fill={C.wheat} />
        {/* near side */}
        <Limb {...near} phase="w-b" rear hip={[52, 50]} knee={[48, 73]} foot={[51, 93]} />
        <Limb {...near} phase="w-a" hip={[99, 50]} knee={[100, 73]} foot={[100, 93]} />
        {/* neck, collar, head */}
        <path d="M95 36 C 100 28 108 21 116 19 L 126 30 C 120 38 112 46 104 48 C 99 46 96 42 95 36 Z" fill={C.toffee} />
        <path d="M105 25.5 C 108 30 111 36 113 41" stroke={C.honey} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <g className="w-part w-nod" style={origin([113, 42])}>
          <circle cx="114" cy="45.2" r="2.7" fill={C.honey} />
          <circle cx="114" cy="45.2" r="1.1" fill="#b77d32" />
        </g>
        <g className="w-part w-nod" style={origin([108, 34])}>
          <circle cx="122" cy="24" r="12.5" fill={C.toffee} />
          <path d="M119.5 12.5 C 122.5 16 124.5 20 125.5 24" stroke={C.wheat} strokeWidth="3" strokeLinecap="round" opacity="0.85" fill="none" />
          <path d="M124 21 C 134 18 143 22 144 28 C 145 34 139 37 131 36 C 126 35.5 123 32 123 28 Z" fill={C.wheat} />
          <ellipse cx="129.5" cy="30" rx="2.6" ry="1.6" fill={C.coral} opacity="0.3" />
          <path className="pet-tongue" d="M132.5 33.5 C 132 39 134 42.5 137 41.5 C 139 40.5 138.5 36 137 33.5 Z" fill={C.coral} />
          <path d="M135 35 L 135.3 39" stroke="#cf6d58" strokeWidth="0.8" strokeLinecap="round" />
          <path d="M141 31 C 139 34 135 35 131 33.5" stroke={C.espresso} strokeWidth="1.3" strokeLinecap="round" opacity="0.75" fill="none" />
          <ellipse cx="143" cy="26.5" rx="3.4" ry="2.7" fill={C.espresso} />
          <circle cx="142" cy="25.6" r="0.8" fill={C.cream} opacity="0.7" />
          <path d="M122.5 14.8 Q 125.5 13.4 128.5 15" stroke={C.walnut} strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <circle cx="125.5" cy="19.5" r="2.5" fill={C.espresso} />
          <circle cx="126.4" cy="18.6" r="0.85" fill={C.cream} />
          <g className="w-part w-ear" style={origin([116, 13])}>
            <path d="M117 12 C 109 12 105 22 107 33 C 108 38 113 38 115 33 C 117 27 119 18 117 12 Z" fill={C.walnut} />
            <path d="M112 17 C 109.5 22 109.5 28 110.5 33" stroke="#4f321b" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" fill="none" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Side-on tabby on a stroll (faces right). Ringed tail, collar bell, blinking eye; looks up when it stops. */
export function WalkingCat({ className }: { className?: string }) {
  const far = { upper: '#c4883c', lower: '#c4883c', paw: C.wheatDeep, w: 6.4 } as const;
  const near = { upper: C.honey, lower: C.honey, paw: C.wheat, w: 6.4 } as const;
  return (
    <svg viewBox="0 0 150 100" className={className} overflow="visible" {...svgProps}>
      <ellipse className="w-shadow" cx="78" cy="97.6" rx="34" ry="2.8" fill="#000" opacity="0.3" />
      <g className="walk-bob">
        <Limb {...far} phase="w-a" rear hip={[61, 56]} knee={[58, 76]} foot={[60, 93]} />
        <Limb {...far} phase="w-b" hip={[93, 56]} knee={[94, 76]} foot={[94, 93]} />
        <g className="w-part w-tail-sway" style={origin([48, 50])}>
          <path d="M48 50 C 36 48 28 40 30 28 C 31.5 19 38 15 41 20" stroke={C.honey} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M44 49.2 C 36 47 28 40 30 28 C 31.5 19 38 15 41 20" stroke={C.toffee} strokeWidth="5.6" strokeDasharray="3 5" fill="none" />
        </g>
        <path d="M46 54 C 46 46 52 42 62 42 L 94 42 C 104 42 110 47 110 55 C 110 62 104 66 96 66 L 58 66 C 50 66 46 61 46 54 Z" fill={C.honey} />
        <ellipse cx="57" cy="55" rx="9" ry="10" fill={C.toffee} opacity="0.16" />
        <path d="M62 43 C 64 48 64 51 62 55 M71 42.5 C 73 48 73 52 71 56 M80 42.5 C 82 48 82 52 80 56 M89 43 C 91 47 91 50 89 53" stroke={C.toffee} strokeWidth="2.8" strokeLinecap="round" opacity="0.85" fill="none" />
        <path d="M56 65.6 C 66 60.5 86 60.5 98 65.6 L 96 66 L 58 66 Z" fill={C.wheat} opacity="0.7" />
        <path d="M100 48 C 108 50 111 57 106 63 C 102 65 98 62 98 57 Z" fill={C.wheat} />
        <Limb {...near} phase="w-b" rear hip={[55, 56]} knee={[52, 76]} foot={[54, 93]} />
        <Limb {...near} phase="w-a" hip={[99, 56]} knee={[100, 76]} foot={[100, 93]} />
        <path d="M96 46 C 100 40 106 36 110 34 L 120 44 C 114 50 106 54 100 54 Z" fill={C.honey} />
        <path d="M107.5 35 C 109.5 40 111 45.5 112 50" stroke={C.coral} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <circle cx="113" cy="53.2" r="2.4" fill={C.honey} />
        <path d="M111.4 53.8 L 114.6 53.8" stroke="#a8742c" strokeWidth="0.7" />
        <g className="w-part w-look" style={origin([106, 46])}>
          <g className="w-part w-nod" style={origin([106, 46])}>
            <path d="M105 31 L 105.6 15.5 Q 106.4 14 107.6 15.2 L 116 25 Z" fill="#d1923f" />
            <ellipse cx="117" cy="36" rx="14" ry="12.5" fill={C.honey} />
            <g className="w-part w-twitch" style={origin([122, 27])}>
              <path d="M116.5 25.5 L 122.6 12.2 Q 124 11 125 12.6 L 128.4 29 Z" fill={C.honey} />
              <path d="M119 24.5 L 123.4 15.6 L 125.9 26.4 Z" fill={C.coral} opacity="0.75" />
            </g>
            <path d="M111 26 L 112 30 M115 25 L 115.5 29.5 M119 25.5 L 118.8 29.5" stroke={C.toffee} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M105.5 38 L 110.5 38.5 M106 42 L 110.5 41.5" stroke={C.toffee} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
            <ellipse cx="127" cy="40.5" rx="6.6" ry="4.8" fill={C.wheat} />
            <ellipse cx="121" cy="41.5" rx="2.6" ry="1.6" fill={C.coral} opacity="0.28" />
            <path d="M130.4 36 L 134 36 L 132.2 38.5 Z" fill={C.coral} strokeLinejoin="round" />
            <path d="M132.2 38.5 Q 132.4 41.2 129.6 41.8" stroke={C.espresso} strokeWidth="1.1" strokeLinecap="round" opacity="0.8" fill="none" />
            <g className="pet-blink" style={{ '--d': '1.4s' } as CSSProperties}>
              <ellipse cx="123" cy="32.5" rx="2.9" ry="3.3" fill="#eef0c4" />
              <ellipse cx="124" cy="32.6" rx="1.05" ry="2.6" fill={C.espresso} />
              <circle cx="124.6" cy="31.4" r="0.7" fill={C.cream} />
            </g>
            <path d="M128 40 L 143 37.5 M128.5 42 L 143.5 43.5 M128 43.5 L 141 47" stroke={C.cream} strokeOpacity="0.7" strokeWidth="0.9" strokeLinecap="round" />
          </g>
        </g>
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
