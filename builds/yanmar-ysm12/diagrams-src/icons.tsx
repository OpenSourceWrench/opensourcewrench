// Small plain pictures of the parts, about 40 x 40 around (0, 0), for the boxes of the two charts. The <svg> needs <MetalDefs />.
import type { ReactNode } from 'react';
import { fill, view, type Metal } from '../../../scripts/diagram-art';
import { facePath, innerOutside, outerInside, PUMP } from './art-oil';

const INK = { stroke: '#1d2327', strokeWidth: 1.1, strokeLinejoin: 'round' as const };
const v = view({ yaw: -32, tilt: 18, scale: 1 });

/** A coil spring from x1 to x2, with its back wires behind its front ones. */
export function Spring({ x1, x2, y, r, turns = 6, wire = 3 }: { x1: number; x2: number; y: number; r: number; turns?: number; wire?: number }) {
  const step = (x2 - x1) / turns;
  const strands = (from: number, to: number, light: string) =>
    Array.from({ length: turns }, (_x, i) => {
      const x = x1 + i * step;
      const d = from < to ? `M${x},${y - r} L${x + step / 2},${y + r}` : `M${x + step / 2},${y + r} L${x + step},${y - r}`;
      return (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={d} stroke="#1d2327" strokeWidth={wire + 1.4} />
          <path d={d} stroke={light} strokeWidth={wire - 0.4} />
        </g>
      );
    });
  return <g>{strands(1, 0, '#8b939a')}{strands(0, 1, '#dfe4e8')}</g>;
}

/** The ball's shading: a <radialGradient>, once in each <svg> that has a ball. */
export const BallDefs = () => (
  <defs>
    <radialGradient id="steel-ball" cx=".36" cy=".3" r=".75">
      <stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#c8ced4" /><stop offset="1" stopColor="#4f565d" />
    </radialGradient>
  </defs>
);
export const Ball = ({ x, y, r }: { x: number; y: number; r: number }) => <circle cx={x} cy={y} r={r} fill="url(#steel-ball)" stroke="#1d2327" strokeWidth={r > 9 ? 1.6 : 1.1} />;

/** A round bar lying down, and one standing up. */
const Lying = ({ x, y, w, h, metal = 'steel' }: { x: number; y: number; w: number; h: number; metal?: Metal }) => <rect x={x} y={y} width={w} height={h} rx={1} fill={fill(metal, 'round')} {...INK} />;
const Standing = (p: { x: number; y: number; w: number; h: number; metal?: Metal }) => <g transform="rotate(-90)"><Lying x={-p.y - p.h} y={p.x} w={p.h} h={p.w} metal={p.metal} /></g>;
const Tube = ({ d }: { d: string }) => (
  <g fill="none" strokeLinejoin="round">
    <path d={d} stroke="#1d2327" strokeWidth={10} /><path d={d} stroke="#b9c0c6" strokeWidth={7.6} /><path d={d} stroke="#f0f3f5" strokeWidth={2.6} />
  </g>
);
const Drop = ({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M0,-16 C5,-7 11,-1 11,5 A11,11 0 0 1 -11,5 C-11,-1 -5,-7 0,-16 z" className="dg-oil-drop" />
);
/** A plain bearing ring, seen from one side. */
const Ring = ({ x = 0 }: { x?: number }) => <g transform={`translate(${x} 0)`}><v.Round from={-8} to={8} r={17} bore={12} /></g>;
const Piston = () => (
  <g>
    <Lying x={-19} y={-15} w={38} h={30} metal="aluminum" />
    {[-14, -9, -4, 1].map((x) => <rect key={x} x={x} y={-16} width={2.4} height={32} fill="#1d2327" />)}
  </g>
);

export const ICONS = {
  suction: <Tube d="M-16,-10 H2 Q8,-10 8,-4 V18" />,
  pump: (
    <g>
      <circle r={20} fill={fill('aluminum', 'side')} {...INK} />
      <circle r={16.6} fill={fill('steel', 'flat')} {...INK} />
      <path d={facePath(outerInside, 0, 0, 0.145)} fill="#33393e" />
      <path d={facePath(innerOutside, 0, 0, 0.145)} fill={fill('iron', 'flat')} {...INK} strokeWidth={0.8} />
      <circle cy={PUMP.offset * 0.145} r={2} fill="#1d2327" />
    </g>
  ),
  filter: (
    <g>
      <rect x={-12} y={-15} width={24} height={30} fill={fill('steel', 'flat')} {...INK} />
      <path d={`${[-8, -4, 0, 4, 8].map((x) => `M${x},-15 V15`).join(' ')} ${[-11, -7, -3, 1, 5, 9].map((y) => `M-12,${y + 1} H12`).join(' ')}`} stroke="#565e64" strokeWidth={0.8} fill="none" />
      <Lying x={-14} y={-19} w={28} h={5} />
      <Lying x={-14} y={14} w={28} h={5} />
    </g>
  ),
  regulator: (
    <g>
      <Lying x={-21} y={-9} w={8} h={18} />
      <Spring x1={-12} x2={5} y={0} r={7} turns={4} wire={2} />
      <Ball x={12} y={0} r={8.5} />
    </g>
  ),
  pipe: <Tube d="M-18,14 H-6 Q0,14 0,8 V-6 Q0,-12 6,-12 H18" />,
  leak: <g><Tube d="M-19,-8 H19" /><Drop y={10} k={0.55} /></g>,
  ring: <Ring />,
  halves: (
    <g>
      {[-1, 1].map((s) => (
        <path key={s} d={`M-17,${s * 2.5} A17,17 0 0 ${s < 0 ? 1 : 0} 17,${s * 2.5} H12 A12,12 0 0 ${s < 0 ? 0 : 1} -12,${s * 2.5} z`} fill={fill('steel', 'flat')} {...INK} />
      ))}
    </g>
  ),
  piston: <Piston />,
  gears: <v.Round from={-5} to={5} r={19} teeth={18} tooth={4} bore={6} />,
  rockerShaft: <Lying x={-20} y={-6} w={40} h={12} />,
  pushRods: (
    <g>
      <Standing x={-13} y={-19} w={5} h={38} />
      <Standing x={5} y={-19} w={4} h={32} />
      <path d="M5,9 Q4,14 -3,16 V19 H17 V16 Q10,14 9,9 z" fill={fill('steel', 'flat')} {...INK} />
    </g>
  ),
  cam: (
    <g>
      <Standing x={-7} y={-20} w={14} h={14} />
      <path d="M0,-6 C5,-6 8,-1 11,5 A12,12 0 1 1 -11,5 C-8,-1 -5,-6 0,-6 z" fill={fill('iron', 'flat')} {...INK} />
      <circle cy={9} r={3.5} fill="#33393e" />
    </g>
  ),
  dipstick: (
    <g>
      <circle cy={-14} r={5} fill="none" stroke="#1d2327" strokeWidth={3} />
      <Standing x={-2.5} y={-9} w={5} h={28} />
      <rect x={-1.9} y={8} width={3.8} height={10.4} className="dg-oil-drop" stroke="none" />
    </g>
  ),
  gauge: (
    <g>
      <Standing x={-4} y={13} w={8} h={7} metal="bronze" />
      <circle cy={-3} r={17} fill={fill('steel', 'side')} {...INK} />
      <circle cy={-3} r={13.5} fill="#fff" {...INK} strokeWidth={0.8} />
      <path d={[-120, -72, -24, 24, 72, 120].map((a) => { const q = (a * Math.PI) / 180; return `M${(10 * Math.sin(q)).toFixed(1)},${(-3 - 10 * Math.cos(q)).toFixed(1)} L${(12.5 * Math.sin(q)).toFixed(1)},${(-3 - 12.5 * Math.cos(q)).toFixed(1)}`; }).join(' ')} stroke="#1d2327" strokeWidth={1.2} />
      <path d="M0,-3 L-7,2" className="dg-needle" />
      <circle cy={-3} r={2} fill="#1d2327" />
    </g>
  ),
  oil: <Drop k={1.1} />,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof ICONS;

export const Icon = ({ x, y, name, k = 1 }: { x: number; y: number; name: IconName; k?: number }) => <g transform={`translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}`}>{ICONS[name]}</g>;
