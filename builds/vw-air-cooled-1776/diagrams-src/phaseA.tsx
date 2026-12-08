import type { ReactElement } from 'react';
import { Arrow, BEARING_TYPE, C, Diagram, Label, Leader, Num, P, R, SplitLine } from './kit';

const AXIS = 'dg-axis';

/** B1: Labeled crank with journals and main bearing positions. #3 sits inboard of the gears, #4 outboard. */
export function CrankLabeled() {
  const mains = [
    { n: '#1', x: 90 },
    { n: '#2', x: 255 },
    { n: '#3', x: 420 },
    { n: '#4', x: 585 },
  ];
  const throws = [
    { x: 145, up: true },
    { x: 200, up: false },
    { x: 310, up: false },
    { x: 365, up: true },
  ];
  const y = 130;
  return (
    <Diagram title="Labeled crank with journals and main bearing positions" height={310}>
      {() => (
        <>
          <line x1={40} y1={y} x2={630} y2={y} className={AXIS} />
          {/* flywheel end of the crank, with its dowels */}
          <R x={44} y={y - 24} width={14} height={48} rx={2} />
          {[-14, 0, 14].map((d) => (
            <circle key={d} cx={42} cy={y + d} r={3} className="dg-dowel" />
          ))}
          <Leader x1={42} y1={y - 14} x2={30} y2={62} />
          <Label x={24} y={56} size="sm">dowels</Label>
          {throws.map((t, i) => {
            const ty = t.up ? y - 46 : y + 46;
            return (
              <g key={i}>
                <R x={t.x - 26} y={Math.min(y, ty) - 18} width={10} height={Math.abs(ty - y) + 36} rx={3} />
                <R x={t.x + 16} y={Math.min(y, ty) - 18} width={10} height={Math.abs(ty - y) + 36} rx={3} />
                <R x={t.x - 16} y={ty - 11} width={32} height={22} rx={4} className="dg-part dg-journal" />
              </g>
            );
          })}
          {/* gear seat between #3 and #4: crank gear, spacer, distributor gear, snap ring */}
          <R x={448} y={y - 10} width={104} height={20} rx={2} className="dg-part dg-shaft" />
          <rect x={446} y={y - 32} width={108} height={64} rx={4} className="dg-ghost" />
          <Label x={500} y={y + 52} anchor="middle" size="sm" tone="muted">gears</Label>
          {mains.map((m) => (
            <g key={m.n}>
              <R x={m.x - 18} y={y - 19} width={36} height={38} rx={5} className="dg-part dg-hl" />
              {BEARING_TYPE[m.n] === 'split' && <SplitLine x={m.x - 18} y={y} w={36} />}
              <Label x={m.x} y={y - 34} anchor="middle" weight="bold">
                {m.n}
              </Label>
              <Label x={m.x} y={y + 36} anchor="middle" size="sm" tone="muted">
                {BEARING_TYPE[m.n]}
              </Label>
            </g>
          ))}
          <path d={`M72,${y + 76} v8 H603 v-8`} className="dg-bracket" />
          <Label x={337} y={y + 106} anchor="middle">main bearing positions</Label>
          <Leader x1={365} y1={y - 46} x2={420} y2={44} />
          <Label x={426} y={44}>crank journals</Label>
          <Label x={40} y={y + 140} tone="muted">flywheel end</Label>
          <Label x={630} y={y + 140} anchor="end" tone="muted">pulley end</Label>
        </>
      )}
    </Diagram>
  );
}

/**
 * B1: Exploded front of crank, in the order the B1 procedure installs the parts
 * and the parts list exploded view (fig. 34) shows them, flywheel side first:
 * #3 main bearing, crank gear on its key, spacer, distributor gear, snap ring,
 * #4 main bearing, slinger, then the pulley key.
 */
export const CRANK_FRONT_ORDER = [
  '#3 main bearing',
  'crank gear',
  'spacer',
  'distributor gear',
  'snap ring',
  '#4 main bearing',
  'slinger',
] as const;

export function CrankFront() {
  const y = 150;
  const parts: { label: (typeof CRANK_FRONT_ORDER)[number]; x: number; draw: () => ReactElement }[] = [
    {
      label: '#3 main bearing',
      x: 120,
      draw: () => (
        <g>
          <R x={96} y={y - 46} width={48} height={92} rx={6} className="dg-part dg-hl" />
          <circle cx={106} cy={y + 34} r={4} className="dg-hole" />
          <Label x={120} y={y + 5} anchor="middle" size="sm" weight="bold">#3</Label>
        </g>
      ),
    },
    {
      label: 'crank gear',
      x: 206,
      draw: () => (
        <g>
          <R x={186} y={y - 66} width={40} height={132} rx={3} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={186} x2={226} y1={y - 58 + i * 11} y2={y - 50 + i * 11} className="dg-hatch" />
          ))}
          {/* key in the keyway, under the gear */}
          <R x={190} y={y - 22} width={50} height={9} rx={2} className="dg-part dg-blue" />
        </g>
      ),
    },
    { label: 'spacer', x: 272, draw: () => <R x={262} y={y - 30} width={20} height={60} rx={3} /> },
    {
      label: 'distributor gear',
      x: 338,
      draw: () => (
        <g>
          <R x={318} y={y - 44} width={40} height={88} rx={4} className="dg-part dg-bronze" />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={318} x2={358} y1={y - 36 + i * 14} y2={y - 26 + i * 14} className="dg-hatch" />
          ))}
        </g>
      ),
    },
    { label: 'snap ring', x: 402, draw: () => <R x={398} y={y - 28} width={8} height={56} rx={3} className="dg-part dg-blue" /> },
    {
      label: '#4 main bearing',
      x: 470,
      draw: () => (
        <g>
          <R x={450} y={y - 32} width={40} height={64} rx={6} className="dg-part dg-hl" />
          <circle cx={460} cy={y + 20} r={4} className="dg-hole" />
          <Label x={470} y={y + 4} anchor="middle" size="sm" weight="bold">#4</Label>
        </g>
      ),
    },
    {
      label: 'slinger',
      x: 556,
      draw: () => <P d={`M548,${y - 74} Q574,${y} 548,${y + 74} h6 Q580,${y} 554,${y - 74} z`} />,
    },
  ];
  return (
    <Diagram title="Exploded front of crank" width={740} height={380}>
      {() => (
        <>
          {/* crank web and nose */}
          <R x={20} y={y - 56} width={40} height={112} rx={4} />
          <R x={60} y={y - 13} width={640} height={26} rx={4} className="dg-part dg-shaft" />
          {/* pulley key on the nose */}
          <R x={630} y={y - 21} width={26} height={8} rx={2} className="dg-part dg-blue" />
          <Label x={643} y={y - 30} anchor="middle" size="sm">pulley key</Label>
          {parts.map((p, i) => (
            <g key={p.label}>
              {p.draw()}
              <Num x={p.x} y={36} n={String(i + 1)} />
              <Label x={p.x} y={i % 2 === 0 ? y + 100 : y + 122} anchor="middle" size="sm">
                {p.label}
              </Label>
            </g>
          ))}
          <Label x={120} y={y - 56} anchor="middle" size="sm" tone="muted">full-circle</Label>
          <Label x={470} y={y - 42} anchor="middle" size="sm" tone="muted">full-circle</Label>
          <Leader x1={194} y1={y - 18} x2={160} y2={y - 84} />
          <Label x={154} y={y - 88} anchor="end" size="sm">key</Label>
          <Label x={20} y={y + 122} size="sm" tone="muted">flywheel end</Label>
          <Label x={720} y={y + 122} anchor="end" size="sm" tone="muted">pulley end</Label>

          <Num x={30} y={y + 160} n="1" r={9} />
          <Label x={46} y={y + 164} size="sm">dowel pin hole goes over the dowel pin, which is down, and is offset toward the flywheel</Label>
          <Num x={30} y={y + 186} n="2" r={9} />
          <Label x={46} y={y + 190} size="sm">timing marks facing the pulley side</Label>
          <Num x={350} y={y + 186} n="6" r={9} />
          <Label x={366} y={y + 190} size="sm">dowel pin hole must be offset toward the flywheel</Label>
          <Num x={30} y={y + 212} n="7" r={9} />
          <Label x={46} y={y + 216} size="sm">dish toward the pulley</Label>
        </>
      )}
    </Diagram>
  );
}

/** B2: Rod and cap orientation, tang position, numbers up. */
export function RodOrientation() {
  const cx = 230;
  const cy = 200;
  return (
    <Diagram title="Rod and cap orientation, tang position, numbers up" width={720} height={340}>
      {({ arrow }) => (
        <>
          {/* Rod: small end, beam, big end top half */}
          <C cx={cx} cy={56} r={26} />
          <circle cx={cx} cy={56} r={12} className="dg-hole" />
          <P d={`M${cx - 14},80 L${cx - 30},${cy - 52} L${cx + 30},${cy - 52} L${cx + 14},80 z`} />
          <P d={`M${cx - 64},${cy} A64,64 0 0 1 ${cx + 64},${cy} z`} />
          {/* Cap: bottom half */}
          <P d={`M${cx - 64},${cy + 4} A64,64 0 0 0 ${cx + 64},${cy + 4} z`} className="dg-part dg-cap" />
          {/* Bearing shells */}
          <circle cx={cx} cy={cy + 2} r={40} className="dg-shell" />
          <circle cx={cx} cy={cy + 2} r={34} className="dg-hole" />
          {/* Tang in the notch, at the bottom of the rod half */}
          <R x={cx + 34} y={cy - 9} width={9} height={9} rx={1} className="dg-part dg-blue" />
          <Leader x1={cx + 42} y1={cy - 5} x2={cx + 96} y2={cy - 5} />
          <Label x={cx + 102} y={cy - 8} lines={['tangs at the bottom of the rod,', 'in the notch']} />
          {/* Stamped numbers on rod and cap, same side */}
          <R x={cx - 82} y={cy - 22} width={18} height={18} rx={2} className="dg-part dg-stamp" />
          <R x={cx - 82} y={cy + 8} width={18} height={18} rx={2} className="dg-part dg-stamp" />
          <Leader x1={cx - 82} y1={cy + 2} x2={cx - 112} y2={cy + 2} />
          <Label x={cx - 118} y={cy - 4} anchor="end" lines={['matching', 'numbers']} />
          <Arrow d={`M${cx - 73},${cy - 30} V${cy - 92}`} id={arrow} />
          <Label x={cx - 73} y={cy - 100} anchor="middle" weight="bold">numbers up</Label>
          <Label x={cx} y={cy - 70} anchor="middle" tone="muted">rod</Label>
          <Label x={cx} y={cy + 92} anchor="middle" tone="muted">cap</Label>

          {/* Four rods on the crank, numbers all on one side */}
          <line x1={540} y1={150} x2={700} y2={150} className="dg-axis" />
          {[0, 1, 2, 3].map((i) => {
            const x = 562 + i * 40;
            return (
              <g key={i}>
                <R x={x - 12} y={110} width={24} height={110} rx={10} />
                <R x={x - 6} y={184} width={12} height={12} rx={2} className="dg-part dg-stamp" />
              </g>
            );
          })}
          <Label x={622} y={94} anchor="middle" tone="muted">four rods</Label>
          <Label x={622} y={250} anchor="middle" lines={['All rod numbers', 'on one side.']} />
        </>
      )}
    </Diagram>
  );
}

/**
 * Crank exploded view (front gears, main bearings, rods).
 * Flywheel end (dowels) left, pulley end right. #1 and #2 are exploded up; #3
 * and #4 slide over the nose and are drawn there, with the gears between them
 * (parts list fig. 34). The nose labels are listed from the pulley end.
 */
export const NOSE_FROM_PULLEY_END = [...CRANK_FRONT_ORDER].reverse() as (typeof CRANK_FRONT_ORDER)[number][];

export function CrankExploded() {
  const y = 180;
  const mains = [
    { n: '#1', x: 90 },
    { n: '#2', x: 250 },
  ];
  const throws = [140, 195, 305, 360];
  /** Nose parts, flywheel side first; `at` is where its leader starts. */
  const nose: { label: (typeof CRANK_FRONT_ORDER)[number]; at: [number, number]; draw: ReactElement }[] = [
    {
      label: '#3 main bearing',
      at: [405, y + 35],
      draw: (
        <g>
          <R x={388} y={y - 35} width={34} height={70} rx={5} className="dg-part dg-hl" />
          <Label x={405} y={y + 5} anchor="middle" size="sm" weight="bold">#3</Label>
        </g>
      ),
    },
    { label: 'crank gear', at: [445, y + 48], draw: <R x={432} y={y - 48} width={26} height={96} rx={2} /> },
    { label: 'spacer', at: [470, y + 23], draw: <R x={464} y={y - 23} width={12} height={46} rx={2} /> },
    { label: 'distributor gear', at: [494, y + 32], draw: <R x={482} y={y - 32} width={24} height={64} rx={2} className="dg-part dg-bronze" /> },
    { label: 'snap ring', at: [514, y + 21], draw: <R x={512} y={y - 21} width={5} height={42} rx={2} className="dg-part dg-blue" /> },
    {
      label: '#4 main bearing',
      at: [537, y + 24],
      draw: (
        <g>
          <R x={523} y={y - 24} width={28} height={48} rx={4} className="dg-part dg-hl" />
          <Label x={537} y={y + 4} anchor="middle" size="sm" weight="bold">#4</Label>
        </g>
      ),
    },
    { label: 'slinger', at: [578, y + 52], draw: <P d={`M570,${y - 60} Q590,${y} 570,${y + 60} h5 Q595,${y} 575,${y - 60} z`} /> },
  ];
  const listX = 624;
  const listY = (label: string) => y + 66 + NOSE_FROM_PULLEY_END.indexOf(label as never) * 19;
  return (
    <Diagram title="Crank exploded view (front gears, main bearings, rods)" width={780} height={440}>
      {({ arrow }) => (
        <>
          {/* Crank, flywheel end with dowels on the left */}
          <R x={50} y={y - 13} width={690} height={26} rx={6} className="dg-part dg-shaft" />
          <R x={40} y={y - 24} width={14} height={48} rx={2} />
          {[-14, 0, 14].map((d) => (
            <circle key={d} cx={38} cy={y + d} r={3} className="dg-dowel" />
          ))}
          <Leader x1={38} y1={y + 14} x2={30} y2={y + 40} />
          <Label x={20} y={y + 50} size="sm">dowels</Label>
          <Label x={20} y={y + 70} size="sm" tone="muted">flywheel end</Label>
          <Label x={740} y={y - 24} anchor="end" size="sm" tone="muted">pulley end</Label>
          {throws.map((x, i) => (
            <R key={i} x={x - 14} y={i % 3 === 0 ? y - 54 : y - 14} width={28} height={68} rx={6} />
          ))}

          {/* Nose: #3, gears, #4, slinger */}
          {nose.map((p) => (
            <g key={p.label}>{p.draw}</g>
          ))}
          <Label x={475} y={y - 66} anchor="middle" size="sm" weight="bold">front gears</Label>
          <Label x={405} y={y - 44} anchor="middle" size="sm" tone="muted">full-circle</Label>
          <Label x={537} y={y - 34} anchor="middle" size="sm" tone="muted">full-circle</Label>
          {nose.map((p) => (
            <g key={p.label}>
              <Leader x1={p.at[0]} y1={p.at[1]} x2={listX - 6} y2={listY(p.label) - 4} />
              <Label x={listX} y={listY(p.label)} size="sm">
                {p.label}
              </Label>
            </g>
          ))}

          {/* #1 and #2 exploded up, over their journals */}
          <Label x={170} y={28} anchor="middle" weight="bold">main bearings</Label>
          {mains.map((m) => (
            <g key={m.n}>
              <R x={m.x - 18} y={46} width={36} height={40} rx={6} className="dg-part dg-hl" />
              {BEARING_TYPE[m.n] === 'split' && <SplitLine x={m.x - 18} y={70} w={36} />}
              <Label x={m.x} y={60} anchor="middle" size="sm" weight="bold">
                {m.n}
              </Label>
              <Label x={m.x + 24} y={70} size="sm" tone="muted">
                {BEARING_TYPE[m.n]}
              </Label>
              <Arrow d={`M${m.x},92 V${y - 24}`} id={arrow} />
            </g>
          ))}

          {/* Rods exploded down, under the throws */}
          {throws.map((x, i) => (
            <g key={i}>
              <Arrow d={`M${x},${y + (i % 3 === 0 ? 20 : 60)} V${y + 74}`} id={arrow} />
              <C cx={x} cy={y + 102} r={20} />
              <circle cx={x} cy={y + 102} r={12} className="dg-hole" />
              <R x={x - 6} y={y + 120} width={12} height={34} rx={3} />
              <C cx={x} cy={y + 164} r={10} />
            </g>
          ))}
          <Label x={70} y={y + 106} weight="bold">rods</Label>
        </>
      )}
    </Diagram>
  );
}
