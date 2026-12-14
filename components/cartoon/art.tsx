/**
 * Hand-built cartoon illustrations. Every shape uses the theme's CSS colour
 * variables, so the art follows light/dark mode, and the dark "line art" is
 * the same --outline ink as the sticker borders around the UI.
 */
import { cn } from "@/lib/utils";

const INK = "hsl(var(--outline))";
const c = (name: string) => `hsl(var(--${name}))`;
const STROKE = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type ArtProps = { className?: string };

/** Ollie the owl — the Scholaris mascot. `wave` makes the right wing wave. */
export function Mascot({ className, wave = false }: ArtProps & { wave?: boolean }) {
  return (
    <svg viewBox="0 0 220 240" className={cn("overflow-visible", className)} aria-hidden="true">
      {/* shadow */}
      <ellipse cx="110" cy="228" rx="62" ry="9" fill={INK} opacity="0.15" />
      {/* feet */}
      <ellipse cx="88" cy="214" rx="14" ry="8" fill={c("coral")} {...STROKE} />
      <ellipse cx="132" cy="214" rx="14" ry="8" fill={c("coral")} {...STROKE} />
      {/* left wing */}
      <path d="M48 120 C 22 140, 24 182, 52 192 C 58 168, 60 146, 48 120 Z" fill={c("primary")} {...STROKE} />
      {/* right wing (waves) */}
      <g className={wave ? "origin-[170px_128px] animate-wave" : undefined}>
        <path d="M172 120 C 198 140, 196 182, 168 192 C 162 168, 160 146, 172 120 Z" fill={c("primary")} {...STROKE} />
      </g>
      {/* ear tufts */}
      <path d="M62 62 L 70 26 L 96 52 Z" fill={c("grape")} {...STROKE} />
      <path d="M158 62 L 150 26 L 124 52 Z" fill={c("grape")} {...STROKE} />
      {/* body */}
      <path
        d="M110 40 C 166 40, 182 84, 180 132 C 178 184, 148 212, 110 212 C 72 212, 42 184, 40 132 C 38 84, 54 40, 110 40 Z"
        fill={c("grape")}
        {...STROKE}
      />
      {/* belly */}
      <path d="M110 118 C 146 118, 156 150, 152 176 C 148 198, 130 206, 110 206 C 90 206, 72 198, 68 176 C 64 150, 74 118, 110 118 Z" fill="#fff6dc" {...STROKE} strokeWidth={4} />
      {/* belly feathers */}
      <path d="M92 150 q 6 7 12 0 M116 150 q 6 7 12 0 M104 170 q 6 7 12 0" fill="none" {...STROKE} strokeWidth={3.5} />
      {/* eyes */}
      <circle cx="84" cy="96" r="26" fill="#fff" {...STROKE} />
      <circle cx="136" cy="96" r="26" fill="#fff" {...STROKE} />
      <g className="origin-[110px_98px] animate-blink">
        <circle cx="88" cy="99" r="11" fill={INK} />
        <circle cx="132" cy="99" r="11" fill={INK} />
        <circle cx="92" cy="94" r="4" fill="#fff" />
        <circle cx="136" cy="94" r="4" fill="#fff" />
      </g>
      {/* cheeks */}
      <ellipse cx="62" cy="122" rx="9" ry="6" fill={c("bubblegum")} opacity="0.85" />
      <ellipse cx="158" cy="122" rx="9" ry="6" fill={c("bubblegum")} opacity="0.85" />
      {/* beak */}
      <path d="M110 108 L 122 120 L 110 134 L 98 120 Z" fill={c("sun")} {...STROKE} strokeWidth={4} />
      {/* graduation cap */}
      <path d="M68 44 L 110 24 L 152 44 L 110 64 Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M84 50 L 84 64 C 96 74, 124 74, 136 64 L 136 50" fill={INK} />
      <path d="M152 44 L 156 74" stroke={c("sun")} strokeWidth={4} strokeLinecap="round" />
      <circle cx="156" cy="78" r="6" fill={c("sun")} stroke={INK} strokeWidth={3} />
    </svg>
  );
}

/** Smiling sun with slowly turning rays. */
export function Sun({ className }: ArtProps) {
  const rays = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <svg viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden="true">
      <g className="origin-center animate-spin-slow">
        {rays.map((deg) => (
          <rect key={deg} x="56" y="2" width="8" height="20" rx="4" fill={c("sun")} stroke={INK} strokeWidth={3} transform={`rotate(${deg} 60 60)`} />
        ))}
      </g>
      <circle cx="60" cy="60" r="32" fill={c("sun")} stroke={INK} strokeWidth={4} />
      <circle cx="49" cy="56" r="4" fill={INK} />
      <circle cx="71" cy="56" r="4" fill={INK} />
      <path d="M47 68 q 13 12 26 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx="42" cy="66" rx="5" ry="3" fill={c("coral")} opacity="0.7" />
      <ellipse cx="78" cy="66" rx="5" ry="3" fill={c("coral")} opacity="0.7" />
    </svg>
  );
}

export function Cloud({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
      <path
        d="M30 78 C 10 78, 6 52, 26 48 C 24 26, 52 16, 64 32 C 72 10, 108 10, 112 36 C 134 30, 152 50, 138 66 C 150 78, 136 80, 128 78 Z"
        fill="#fff"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Star({ className, color = "sun" }: ArtProps & { color?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      <path
        d="M30 4 L 37 21 L 56 22 L 41 34 L 46 53 L 30 42 L 14 53 L 19 34 L 4 22 L 23 21 Z"
        fill={c(color)}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Pencil({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 40" className={className} aria-hidden="true">
      <rect x="30" y="6" width="100" height="28" fill={c("sun")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M30 6 L 4 20 L 30 34 Z" fill="#ffe2b8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M4 20 L 13 15 L 13 25 Z" fill={INK} />
      <rect x="130" y="6" width="12" height="28" fill="#cfd4dc" stroke={INK} strokeWidth={4} />
      <rect x="142" y="6" width="14" height="28" rx="5" fill={c("bubblegum")} stroke={INK} strokeWidth={4} />
      <path d="M30 16 L 130 16 M30 24 L 130 24" stroke={INK} strokeWidth={2} opacity="0.35" />
    </svg>
  );
}

export function Books({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <rect x="10" y="78" width="100" height="22" rx="4" fill={c("coral")} stroke={INK} strokeWidth={4} />
      <rect x="18" y="56" width="88" height="22" rx="4" fill={c("leaf")} stroke={INK} strokeWidth={4} />
      <rect x="14" y="34" width="92" height="22" rx="4" fill={c("primary")} stroke={INK} strokeWidth={4} />
      <path d="M24 89 h40 M28 67 h30 M24 45 h46" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity="0.8" />
      {/* apple on top */}
      <path d="M60 32 C 44 32, 44 8, 58 12 C 60 13, 62 13, 64 12 C 78 8, 78 32, 62 32 Z" fill={c("destructive")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M61 12 C 61 6, 64 3, 68 2" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M64 8 C 70 2, 78 4, 78 8 C 72 11, 68 10, 64 8 Z" fill={c("leaf")} stroke={INK} strokeWidth={2.5} />
    </svg>
  );
}

export function Rocket({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 140" className={cn("overflow-visible", className)} aria-hidden="true">
      <path d="M38 104 C 36 122, 50 136, 50 136 C 50 136, 64 122, 62 104 Z" fill={c("sun")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M44 104 C 44 116, 50 124, 50 124 C 50 124, 56 116, 56 104 Z" fill={c("coral")} />
      <path d="M30 70 L 12 100 L 34 98 Z" fill={c("coral")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M70 70 L 88 100 L 66 98 Z" fill={c("coral")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M50 4 C 80 26, 76 78, 66 106 L 34 106 C 24 78, 20 26, 50 4 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M50 4 C 60 11, 66 20, 69 30 L 31 30 C 34 20, 40 11, 50 4 Z" fill={c("coral")} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx="50" cy="58" r="13" fill={c("sky")} stroke={INK} strokeWidth={4} />
      <circle cx="46" cy="54" r="4" fill="#fff" />
    </svg>
  );
}

export function Rainbow({ className }: ArtProps) {
  const bands = ["coral", "sun", "leaf", "primary", "grape"];
  return (
    <svg viewBox="0 0 200 110" className={className} aria-hidden="true">
      {bands.map((b, i) => {
        const r = 90 - i * 14;
        return (
          <path key={b} d={`M${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100`} fill="none" stroke={c(b)} strokeWidth={14} />
        );
      })}
      <path d="M3 100 A 97 97 0 0 1 197 100" fill="none" stroke={INK} strokeWidth={3} />
      <path d="M31 100 A 69 69 0 0 1 169 100" fill="none" stroke={INK} strokeWidth={3} />
    </svg>
  );
}

/** Wavy section edge. Put it at the top of a coloured section; `fill` is a CSS colour. */
export function WaveEdge({ className, fill }: ArtProps & { fill: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={cn("block h-10 w-full md:h-14", className)} aria-hidden="true">
      <path d="M0 30 C 180 0, 360 60, 540 30 C 720 0, 900 60, 1080 30 C 1260 0, 1350 40, 1440 30 L 1440 60 L 0 60 Z" fill={fill} />
      <path d="M0 30 C 180 0, 360 60, 540 30 C 720 0, 900 60, 1080 30 C 1260 0, 1350 40, 1440 30" fill="none" stroke={INK} strokeWidth={4} />
    </svg>
  );
}
