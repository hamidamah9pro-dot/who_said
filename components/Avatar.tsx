// Avatar BD généré à partir du pseudo : même pseudo = même visage, sans rien stocker en base
const h = (s: string) => [...s.toLowerCase()].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7);
const BG = ["#facc15", "#f87171", "#e5e5e5", "#fb923c", "#a3a3a3"];
const SKIN = ["#fcd9b6", "#e0ac82", "#c68642", "#8d5524", "#5c3a21"];
const HAIR = ["#0a0a0a", "#7f1d1d", "#451a03", "#facc15", "#525252"];
const HAIR_PATH = [
  "M14 34Q14 12 32 12Q50 12 50 34Q40 22 32 24Q24 22 14 34Z",
  "M14 32L18 12L26 22L32 10L38 22L46 12L50 32Q40 24 32 26Q24 24 14 32Z",
  "M27 21Q32 6 37 21Z",
];

export default function Avatar({ seed, size = 40 }: { seed: string; size?: number }) {
  const x = h(seed || "?");
  const pick = <T,>(a: T[], shift: number) => a[(x >>> shift) % a.length];
  const eyes = (x >>> 12) % 3, mouth = (x >>> 15) % 3;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={`Avatar de ${seed}`} className="shrink-0">
      <circle cx="32" cy="32" r="30" fill={pick(BG, 0)} stroke="#000" strokeWidth="4" />
      <circle cx="32" cy="36" r="18" fill={pick(SKIN, 3)} stroke="#000" strokeWidth="3" />
      <path d={HAIR_PATH[(x >>> 9) % 3]} fill={pick(HAIR, 6)} stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      {eyes === 0 && <><circle cx="25" cy="36" r="3" /><circle cx="39" cy="36" r="3" /></>}
      {eyes === 1 && <path d="M21 36h8M35 36h8" stroke="#000" strokeWidth="3" strokeLinecap="round" />}
      {eyes === 2 && <>{[25, 39].map((c) => <g key={c}><circle cx={c} cy="36" r="5" fill="#fff" stroke="#000" strokeWidth="2" /><circle cx={c + 1} cy="36" r="2" /></g>)}</>}
      {mouth === 0 && <path d="M24 45Q32 53 40 45" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />}
      {mouth === 1 && <ellipse cx="32" cy="48" rx="5" ry="4" fill="#7f1d1d" stroke="#000" strokeWidth="2" />}
      {mouth === 2 && <path d="M25 46Q34 49 40 42" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}
