import { useId, type CSSProperties } from 'react';
import { C } from './FooterPets';

/**
 * Peeking pets, drawn in two layers that share one coordinate system (viewBox W x 240):
 *  - the back layer (body, head, tail) sits BEHIND the footer; its ledge line LY lines up with the footer's top edge
 *  - the front layer (paws) sits IN FRONT of the footer, draped over that edge with a soft cast shadow
 * Both SVGs are laid over the same box, so the paws always meet the arms at the ledge.
 */
export const LY = 168;
const VH = 240;
const svgProps = { 'aria-hidden': true, focusable: false } as const;

function useUid(prefix: string) {
  const id = prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (name: string) => `${id}-${name}`;
}

/** Dark wash that sinks the body into the wall's shadow towards the ledge */
function LedgeShade({ id }: { id: string }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="128" x2="0" y2={LY}>
      <stop offset="0" stopColor="#140c06" stopOpacity="0" />
      <stop offset="1" stopColor="#140c06" stopOpacity="0.62" />
    </linearGradient>
  );
}

function PawShadow({ x, blur }: { x: number; blur: string }) {
  return <ellipse cx={x} cy={LY + 22} rx="21" ry="5.5" fill="#0b0704" opacity="0.6" filter={`url(#${blur})`} />;
}

/* ------------------------------------------------------------------ Dog */

export const DOG_W = 220;

export function DogBack({ className, delay = 0 }: { className?: string; delay?: number }) {
  const u = useUid('dg');
  const torso = 'M40 240 C 40 186 66 146 110 142 C 154 146 180 186 180 240 Z';
  const arms =
    'M51 240 L 52 168 C 53 152 62 144 72 144 C 83 144 92 152 92 168 L 92 240 Z M128 240 L 128 168 C 128 152 137 144 148 144 C 158 144 167 152 168 168 L 169 240 Z';
  return (
    <svg viewBox={`0 0 ${DOG_W} ${VH}`} className={className} style={{ '--d': `${delay}s` } as CSSProperties} {...svgProps}>
      <defs>
        <radialGradient id={u('head')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c99459" />
          <stop offset="0.55" stopColor={C.toffee} />
          <stop offset="1" stopColor="#71482a" />
        </radialGradient>
        <linearGradient id={u('ear')} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#7c5231" />
          <stop offset="1" stopColor="#4a2f19" />
        </linearGradient>
        <radialGradient id={u('muz')} cx="0.5" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#fff6e4" />
          <stop offset="0.55" stopColor={C.wheat} />
          <stop offset="1" stopColor="#d6b27c" />
        </radialGradient>
        <linearGradient id={u('body')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e4628" />
          <stop offset="0.5" stopColor="#a87645" />
          <stop offset="1" stopColor="#6e4628" />
        </linearGradient>
        <radialGradient id={u('iris')} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#9a6a3c" />
          <stop offset="1" stopColor="#3f2614" />
        </radialGradient>
        <radialGradient id={u('nose')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#5d3d25" />
          <stop offset="1" stopColor="#1f140c" />
        </radialGradient>
        <LedgeShade id={u('shade')} />
      </defs>

      {/* tail wagging behind the shoulder */}
      <g className="pet-tail-wag">
        <path d="M166 206 C 178 178 190 152 205 128" stroke={C.toffee} strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M199.6 136.4 C 201.4 133.6 203.2 130.8 205 128" stroke={C.wheat} strokeWidth="13" strokeLinecap="round" fill="none" />
      </g>

      {/* body behind the wall */}
      <g className="pet-breathe">
        <path d={torso} fill={`url(#${u('body')})`} />
        <path d="M84 240 C 84 192 96 166 110 162 C 124 166 136 192 136 240 Z" fill={C.wheat} />
        <path d="M76 144 C 92 158 128 158 144 144" stroke={C.honey} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M80 143 C 95 154 125 154 140 143" stroke="#f1c27c" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.8" />
        <g className="pet-tag">
          <circle cx="110" cy="161" r="7" fill={C.honey} />
          <circle cx="110" cy="161" r="4" fill="none" stroke="#b9802f" strokeWidth="1.4" />
          <circle cx="107.6" cy="158.6" r="1.6" fill={C.cream} opacity="0.7" />
        </g>
        <path d={arms} fill={`url(#${u('body')})`} />
        <path d="M60 156 C 58 172 58 196 60 220 M160 156 C 162 172 162 196 160 220" stroke="#5a391f" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" fill="none" />
        <path d={`${torso} ${arms}`} fill={`url(#${u('shade')})`} />
      </g>

      {/* head: rises on scroll (data-crane), follows the pointer (data-head), idles (data-tilt), reacts to petting (data-nuzzle) */}
      <g data-crane>
        <g data-head>
          <g data-tilt>
            <g data-nuzzle className="pet-head-breathe">
              <g className="pet-ear-l">
                <path d="M64 48 C 36 46 20 82 28 122 C 32 140 54 140 60 124 C 68 102 76 70 64 48 Z" fill={`url(#${u('ear')})`} />
                <path d="M51 64 C 40 82 38 104 42 124" stroke="#8b5d36" strokeWidth="3" strokeLinecap="round" opacity="0.6" fill="none" />
              </g>
              <g className="pet-ear-r">
                <path d="M156 48 C 184 46 200 82 192 122 C 188 140 166 140 160 124 C 152 102 144 70 156 48 Z" fill={`url(#${u('ear')})`} />
                <path d="M169 64 C 180 82 182 104 178 124" stroke="#8b5d36" strokeWidth="3" strokeLinecap="round" opacity="0.6" fill="none" />
              </g>
              <ellipse cx="110" cy="90" rx="55" ry="51" fill={`url(#${u('head')})`} />
              <path d="M94 44 C 96 34 103 32 106 40 C 108 30 116 30 116 40 C 120 33 127 36 125 46 C 116 42 104 42 94 44 Z" fill="#b27c47" />
              <path d="M110 42 C 101 60 100 82 104 98 L 116 98 C 120 82 119 60 110 42 Z" fill={C.wheat} opacity="0.92" />
              <ellipse cx="86" cy="62" rx="18" ry="8" fill={C.cream} opacity="0.16" transform="rotate(-24 86 62)" />
              <path d="M150 64 C 160 76 164 92 162 106" stroke="#5e3b20" strokeWidth="6" strokeLinecap="round" opacity="0.18" fill="none" />
              <g className="pet-brows">
                <path d="M76 71 Q 86 64 96 71 M124 71 Q 134 64 144 71" stroke={C.walnut} strokeWidth="3.4" strokeLinecap="round" fill="none" />
              </g>
              <ellipse cx="110" cy="117" rx="32" ry="23" fill={`url(#${u('muz')})`} />
              <g fill="#b98e5c">
                <circle cx="91" cy="115" r="1.3" /><circle cx="95" cy="120.5" r="1.3" /><circle cx="89.5" cy="121" r="1.1" />
                <circle cx="129" cy="115" r="1.3" /><circle cx="125" cy="120.5" r="1.3" /><circle cx="130.5" cy="121" r="1.1" />
              </g>
              <g className="pet-blush" fill={C.coral}>
                <ellipse cx="69" cy="109" rx="9" ry="5.5" />
                <ellipse cx="151" cy="109" rx="9" ry="5.5" />
              </g>
              <g className="pet-blink">
                <g className="eyes-open">
                  {[87, 133].map((x) => (
                    <g key={x}>
                      <ellipse cx={x} cy="91" rx="10.5" ry="11" fill={C.cream} />
                      <g data-pupil>
                        <circle cx={x} cy="92" r="7.2" fill={`url(#${u('iris')})`} />
                        <circle cx={x} cy="92" r="4.2" fill={C.espresso} />
                        <circle cx={x + 2.8} cy="89" r="2.2" fill={C.cream} />
                        <circle cx={x - 2.6} cy="95" r="1" fill={C.cream} opacity="0.8" />
                      </g>
                      <path d={`M${x - 10.5} 89 Q ${x} 77 ${x + 10.5} 89`} stroke="#5a3a22" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" fill="none" />
                    </g>
                  ))}
                </g>
              </g>
              <path className="eyes-happy" d="M78 94 Q 87 83 96 94 M124 94 Q 133 83 142 94" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <g className="pet-tongue">
                <path d="M103 127 Q 103 144 110 144 Q 117 144 117 127 Z" fill={C.coral} />
                <path d="M110 130 V 139" stroke="#d0705a" strokeWidth="1.6" strokeLinecap="round" />
              </g>
              <g data-nose>
                <path d="M99 107 Q 110 100 121 107 Q 119 118 110 119 Q 101 118 99 107 Z" fill={`url(#${u('nose')})`} />
                <ellipse cx="105" cy="106" rx="3.4" ry="1.7" fill={C.cream} opacity="0.5" />
                <ellipse cx="105.5" cy="112.5" rx="2.2" ry="1.3" fill="#120b06" />
                <ellipse cx="114.5" cy="112.5" rx="2.2" ry="1.3" fill="#120b06" />
              </g>
              <path d="M110 119 V 125 M110 125 Q 102 133 95 127 M110 125 Q 118 133 125 127" stroke={C.espresso} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function dogPaw(x: number) {
  return `M${x - 20} 164 C ${x - 20} 153 ${x - 11} 148 ${x} 148 C ${x + 11} 148 ${x + 20} 153 ${x + 20} 164 L ${x + 19} 177 C ${x + 18} 185 ${x + 11} 189 ${x} 189 C ${x - 11} 189 ${x - 18} 185 ${x - 19} 177 Z`;
}

export function DogPaws({ className }: { className?: string }) {
  const u = useUid('dp');
  return (
    <svg viewBox={`0 0 ${DOG_W} ${VH}`} className={className} {...svgProps}>
      <defs>
        <linearGradient id={u('paw')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4df" />
          <stop offset="0.45" stopColor={C.wheat} />
          <stop offset="1" stopColor="#d3ad76" />
        </linearGradient>
        <filter id={u('blur')} x="-60%" y="-200%" width="220%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {/* paws over the edge: data-paw idles, data-flop drapes them over on scroll, data-paw-tap reacts to petting */}
      {[72, 148].map((x) => (
        <g key={x} data-paw>
          <g data-flop>
            <PawShadow x={x} blur={u('blur')} />
            <g data-paw-tap>
              <path d={dogPaw(x)} fill={`url(#${u('paw')})`} />
              <path d={`M${x - 20} 164 C ${x - 20} 153 ${x - 11} 148 ${x} 148 C ${x + 11} 148 ${x + 20} 153 ${x + 20} 164 C ${x + 11} 159 ${x - 11} 159 ${x - 20} 164 Z`} fill={C.toffee} />
              <path d={`M${x - 15} ${LY} Q ${x} ${LY - 5} ${x + 15} ${LY}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d={`M${x - 7} 176 V 187 M${x + 7} 176 V 187`} stroke="#bf955c" strokeWidth="2.4" strokeLinecap="round" />
              <path d={`M${x - 17} 184 Q ${x} 192 ${x + 17} 184`} stroke="#b88c53" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" fill="none" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ Cat */

export const CAT_W = 210;

export function CatBack({ className, delay = 0 }: { className?: string; delay?: number }) {
  const u = useUid('ct');
  const tail = 'M46 214 C 20 200 8 168 22 146 C 30 132 20 122 12 128';
  const torso = 'M42 240 C 42 190 66 152 105 148 C 144 152 168 190 168 240 Z';
  const arms =
    'M52 240 L 53 170 C 54 156 62 148 71 148 C 81 148 89 156 89 170 L 89 240 Z M121 240 L 121 170 C 121 156 129 148 139 148 C 148 148 156 156 157 170 L 158 240 Z';
  return (
    <svg viewBox={`0 0 ${CAT_W} ${VH}`} className={className} style={{ '--d': `${delay}s` } as CSSProperties} {...svgProps}>
      <defs>
        <radialGradient id={u('head')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f3c47c" />
          <stop offset="0.55" stopColor={C.honey} />
          <stop offset="1" stopColor="#b97a33" />
        </radialGradient>
        <linearGradient id={u('ear')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98b3e" />
          <stop offset="1" stopColor={C.honey} />
        </linearGradient>
        <linearGradient id={u('inner')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8735f" />
          <stop offset="1" stopColor="#f4a593" />
        </linearGradient>
        <linearGradient id={u('body')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b5762f" />
          <stop offset="0.5" stopColor="#e7ae5e" />
          <stop offset="1" stopColor="#b5762f" />
        </linearGradient>
        <radialGradient id={u('iris')} cx="0.45" cy="0.4" r="0.65">
          <stop offset="0" stopColor="#eef3b0" />
          <stop offset="0.55" stopColor="#cdd67a" />
          <stop offset="1" stopColor="#8f9a3e" />
        </radialGradient>
        <linearGradient id={u('nose')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6a08b" />
          <stop offset="1" stopColor="#d66f58" />
        </linearGradient>
        <LedgeShade id={u('shade')} />
      </defs>

      <g className="pet-tail-curl">
        <path d={tail} stroke={C.honey} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d={tail} stroke={C.toffee} strokeWidth="12.2" strokeDasharray="7 11" strokeDashoffset="-4" fill="none" />
      </g>

      <g className="pet-breathe">
        <path d={torso} fill={`url(#${u('body')})`} />
        <path d="M80 240 C 80 196 90 172 95 168 L 99 172 L 102 165 L 105 170 L 108 165 L 111 172 L 115 168 C 120 172 130 196 130 240 Z" fill="#f7e8cc" />
        <path d="M74 152 C 88 164 122 164 136 152" stroke={C.coral} strokeWidth="6" strokeLinecap="round" fill="none" />
        <g className="pet-bell">
          <circle cx="105" cy="166" r="6.5" fill={C.honey} stroke="#b9802f" strokeWidth="1.2" />
          <path d="M100.6 167.5 H 109.4 M105 167.5 V 171.5" stroke="#9c6a26" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="102.8" cy="163.6" r="1.6" fill={C.cream} opacity="0.75" />
        </g>
        <path d={arms} fill={`url(#${u('body')})`} />
        <path d="M56 160 Q 71 155 86 160 M56 170 Q 71 165 86 170 M124 160 Q 139 155 154 160 M124 170 Q 139 165 154 170" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" opacity="0.7" fill="none" />
        <path d={`${torso} ${arms}`} fill={`url(#${u('shade')})`} />
      </g>

      <g data-crane>
        <g data-head>
          <g data-tilt>
            <g data-nuzzle className="pet-head-breathe">
              <g className="pet-ear-l">
                <path d="M54 82 L 60 20 L 100 54 Z" fill={`url(#${u('ear')})`} stroke="#c98b3e" strokeWidth="5" strokeLinejoin="round" />
                <path d="M63 70 L 66 37 L 89 56 Z" fill={`url(#${u('inner')})`} strokeLinejoin="round" />
                <path d="M67 60 L 73 50 M69 66 L 78 58 M72 72 L 81 65" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
              </g>
              <g className="pet-ear-r">
                <path d="M156 82 L 150 20 L 110 54 Z" fill={`url(#${u('ear')})`} stroke="#c98b3e" strokeWidth="5" strokeLinejoin="round" />
                <path d="M147 70 L 144 37 L 121 56 Z" fill={`url(#${u('inner')})`} strokeLinejoin="round" />
                <path d="M143 60 L 137 50 M141 66 L 132 58 M138 72 L 129 65" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
              </g>
              <path d="M58 96 L 42 108 L 55 111 L 44 123 L 68 119 Z" fill="#d6973f" strokeLinejoin="round" />
              <path d="M152 96 L 168 108 L 155 111 L 166 123 L 142 119 Z" fill="#d6973f" strokeLinejoin="round" />
              <ellipse cx="105" cy="100" rx="54" ry="47" fill={`url(#${u('head')})`} />
              <ellipse cx="84" cy="68" rx="16" ry="7" fill={C.cream} opacity="0.2" transform="rotate(-20 84 68)" />
              <path d="M89 74 L 95 62 L 105 72 L 115 62 L 121 74 M105 54 V 64 M96 52 V 58 M114 52 V 58" stroke={C.toffee} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M52 94 L 63 96 M52 102 L 62 102 M158 94 L 147 96 M158 102 L 148 102" stroke={C.toffee} strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="96" cy="120" rx="12.5" ry="9.5" fill="#f7e8cc" />
              <ellipse cx="114" cy="120" rx="12.5" ry="9.5" fill="#f7e8cc" />
              <ellipse cx="105" cy="130" rx="9" ry="5" fill={C.wheat} />
              <g fill="#c99a5a">
                <circle cx="92" cy="119" r="1.2" /><circle cx="95" cy="124" r="1.2" /><circle cx="89" cy="123" r="1" />
                <circle cx="118" cy="119" r="1.2" /><circle cx="115" cy="124" r="1.2" /><circle cx="121" cy="123" r="1" />
              </g>
              <g className="pet-blush" fill={C.coral}>
                <ellipse cx="70" cy="114" rx="8" ry="5" />
                <ellipse cx="140" cy="114" rx="8" ry="5" />
              </g>
              <g className="pet-blink">
                <g className="eyes-open">
                  {[83, 127].map((x) => (
                    <g key={x}>
                      <ellipse cx={x} cy="97" rx="11" ry="12" fill={`url(#${u('iris')})`} stroke={C.espresso} strokeWidth="1.8" />
                      <g data-pupil>
                        <ellipse className="cat-pupil" cx={x} cy="98" rx="3.4" ry="8.6" fill={C.espresso} />
                        <circle cx={x + 3} cy="92" r="2.2" fill={C.cream} />
                        <circle cx={x - 2.6} cy="102" r="1" fill={C.cream} opacity="0.8" />
                      </g>
                      <path d={`M${x - 11} 94 Q ${x} 82 ${x + 11} 94`} stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" opacity="0.35" fill="none" />
                    </g>
                  ))}
                </g>
              </g>
              <path className="eyes-happy" d="M72 100 Q 83 89 94 100 M116 100 Q 127 89 138 100" stroke={C.espresso} strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <g data-nose>
                <path d="M99 111 L 111 111 L 105 118 Z" fill={`url(#${u('nose')})`} stroke="#e98670" strokeWidth="3" strokeLinejoin="round" />
                <ellipse cx="102.8" cy="111.4" rx="2.2" ry="1" fill={C.cream} opacity="0.6" />
              </g>
              <path d="M105 118.5 Q 99 126 92 121 M105 118.5 Q 111 126 118 121" stroke={C.espresso} strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <g className="pet-whiskers" stroke={C.cream} strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round">
                <path d="M86 116 L 44 106 M86 120 L 42 118 M86 124 L 46 130 M124 116 L 166 106 M124 120 L 168 118 M124 124 L 164 130" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

function catPaw(x: number) {
  return `M${x - 17} 165 C ${x - 17} 155 ${x - 9} 150 ${x} 150 C ${x + 9} 150 ${x + 17} 155 ${x + 17} 165 L ${x + 16} 176 C ${x + 15} 183 ${x + 9} 187 ${x} 187 C ${x - 9} 187 ${x - 15} 183 ${x - 16} 176 Z`;
}

export function CatPaws({ className }: { className?: string }) {
  const u = useUid('cp');
  return (
    <svg viewBox={`0 0 ${CAT_W} ${VH}`} className={className} {...svgProps}>
      <defs>
        <linearGradient id={u('paw')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.5" stopColor="#f7e8cc" />
          <stop offset="1" stopColor="#dcc39b" />
        </linearGradient>
        <filter id={u('blur')} x="-60%" y="-200%" width="220%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {[71, 139].map((x) => (
        <g key={x} data-paw>
          <g data-flop>
            <PawShadow x={x} blur={u('blur')} />
            <g data-paw-tap>
              <path d={catPaw(x)} fill={`url(#${u('paw')})`} />
              <path d={`M${x - 17} 165 C ${x - 17} 155 ${x - 9} 150 ${x} 150 C ${x + 9} 150 ${x + 17} 155 ${x + 17} 165 C ${x + 9} 160 ${x - 9} 160 ${x - 17} 165 Z`} fill={C.honey} />
              <path d={`M${x - 12} 155 Q ${x} 152 ${x + 12} 155`} stroke={C.toffee} strokeWidth="2.4" strokeLinecap="round" opacity="0.8" fill="none" />
              <path d={`M${x - 13} ${LY} Q ${x} ${LY - 4} ${x + 13} ${LY}`} stroke="#fff" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d={`M${x - 6} 176 V 185 M${x + 6} 176 V 185`} stroke="#c9ab80" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
