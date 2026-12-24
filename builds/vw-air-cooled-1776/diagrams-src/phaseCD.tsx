import { fill, path, view, type V3 } from '../../../scripts/diagram-art';
import { DRIVE, DRIVE_Z, driveView, END, ENDPLAY, endView, PUMP, PUMP_TANG, PUMP_X, pumpView } from './art-case';
import { DECK, DECK_Z, deckView, PISTON, PISTON_R, pistonView, RINGS, TIN, TIN_R, TIN_Y, tinView, TIP_R, TIP_X, TIPS, tipView } from './art-top';
import { Arrow, Art, C, Diagram, Label, Leader, Num, P, R, Tag } from './kit';
import { box2, ring, Shaded, solids, useMetal } from './solids';

/** B8: Pump exploded view with gasket order. */
export function OilPumpExploded() {
  const v = pumpView;
  const top = 44;
  const X = PUMP_X;
  const parts = [
    { n: '1', x: X.inner, name: 'inner gasket', note: 'aviation sealant' },
    { n: '2', x: X.body, name: 'pump body', note: '' },
    { n: '3', x: X.outer, name: 'outer gasket', note: 'aviation sealant' },
    { n: '4', x: X.cover, name: 'cover', note: '' },
    { n: '5', x: X.nuts, name: 'sealing nuts', note: '' },
  ];
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const tang = p(PUMP_TANG.from + 4, 0, -5);
  return (
    <Diagram title="Pump exploded view with gasket order" height={480}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="oil-pump-exploded" {...PUMP} />
            {/* the flat end of the drive shaft, which goes into the cam */}
            <Shaded><v.Box center={[PUMP_TANG.from + 8, 0, 0]} size={[18, 6, 17]} metal="blue" /></Shaded>
          </g>
          {parts.map((q) => {
            const [x, y] = p(q.x, 0, q.n === '5' ? 54 : 62);
            return <Num key={q.n} x={x} y={y - (q.n === '5' ? 24 : 36)} n={q.n} />;
          })}
          <Label x={62} y={276} anchor="middle" tone="muted">case</Label>
          <Leader x1={tang[0]} y1={tang[1]} x2={204} y2={282} />
          <Label x={150} y={300} weight="bold" tone="blue">cam drive tang</Label>
          {parts.map((q, i) => (
            <g key={q.n}>
              <Num x={34} y={350 + i * 23} n={q.n} r={10} />
              <Label x={52} y={355 + i * 23}>{q.name}</Label>
              {q.note && <Label x={160} y={355 + i * 23} tone="muted">{q.note}</Label>}
            </g>
          ))}
          <Label x={330} y={355} size="sm" tone="muted">Pump body to case gasket seals only.</Label>
        </>
      )}
    </Diagram>
  );
}

/** B10: End play tool (5760) bolted to the case, read with feeler gauges, and the shim stack location. */
export function FlywheelEndPlay() {
  const v = endView;
  const top = 30;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const E = END;
  const [shim, gauge, adjust, bar] = [p(E.shims[1], 0, -34), p(E.wheel[1] + 4, 4, 44), p(E.tool - 40, 20, E.low - 6), p(E.tool, 10, E.high + 24)];
  const [nut, wheel, crank] = [p(E.wheel[1] + 28, 0, -10), p(E.wheel[1], 60, -72), p(-120, 0, -24)];
  const ends = [p(E.wheel[1] + 20, 0, -80), p(E.wheel[1] + 84, 0, -80)];
  return (
    <Diagram title="End play tool setup on the flywheel face and the shim stack location" height={470}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="flywheel-end-play" {...ENDPLAY} />
            <Shaded>
              {E.shims.map((x) => <v.Round key={x} from={x - 2} to={x + 2} r={34} bore={20} metal="blue" />)}
              {/* the feeler gauge, between the flywheel and the adjusting bolt */}
              <v.Box center={[E.wheel[1] + 7, 8, E.low - 12]} size={[3, 40, 52]} metal="blue" />
            </Shaded>
          </g>
          <Label x={14} y={26} tone="muted">case</Label>
          <Label x={crank[0]} y={crank[1] + 24} anchor="middle" tone="muted">crank</Label>
          <Leader x1={bar[0]} y1={bar[1]} x2={440} y2={36} />
          <Label x={420} y={26} weight="bold">end play tool (5760)</Label>
          <Leader x1={adjust[0]} y1={adjust[1]} x2={506} y2={236} />
          <Label x={512} y={241}>adjusting bolt</Label>
          <Leader x1={gauge[0]} y1={gauge[1]} x2={506} y2={272} />
          <Label x={512} y={277} tone="blue" weight="bold">feeler gauges</Label>
          <Leader x1={nut[0]} y1={nut[1]} x2={506} y2={308} />
          <Label x={512} y={313}>gland nut</Label>
          <Arrow d={`M${(ends[0][0] + ends[1][0]) / 2},${(ends[0][1] + ends[1][1]) / 2} L${ends[1].join()}`} id={arrow} />
          <Arrow d={`M${(ends[0][0] + ends[1][0]) / 2},${(ends[0][1] + ends[1][1]) / 2} L${ends[0].join()}`} id={arrow} />
          <Label x={ends[1][0] + 10} y={ends[1][1] + 6} weight="bold">end play</Label>
          <Label x={ends[1][0] + 10} y={ends[1][1] + 28}>.003 to .005"</Label>
          <Label x={ends[1][0] + 10} y={ends[1][1] + 49}>Limit .006"</Label>
          <Leader x1={wheel[0]} y1={wheel[1]} x2={352} y2={434} />
          <Label x={358} y={442} weight="bold">flywheel</Label>
          <Leader x1={shim[0]} y1={shim[1]} x2={200} y2={374} />
          <Label x={196} y={394} anchor="middle" weight="bold" tone="blue">shim stack location</Label>
        </>
      )}
    </Diagram>
  );
}

/** C2: Piston crown with arrow, ring groove stack and gap indexing positions. */
export function PistonRings() {
  const v = pistonView;
  const top = 20;
  const at = (z: number, r = PISTON_R): [number, number] => { const q = v.at(r * Math.cos(-0.5), r * Math.sin(-0.5), z); return [q[0], q[1] + top]; };
  // A slice through the piston's edge, much larger. The cylinder side is on the right.
  const sx = 300;
  const edge = sx + 62;
  const Slice = ({ d, metal }: { d: string; metal: 'aluminum' | 'steel' | 'iron' | 'blue' }) => <path d={d} fill={fill(metal, 'flat')} stroke="#1d2327" strokeWidth={1.6} strokeLinejoin="round" />;
  const g = [58, 116, 172];
  const ringC = { x: 150, y: 470, r: 92 };
  const gap = (deg: number, r = ringC.r - 9): [number, number] => [ringC.x + r * Math.sin((deg * Math.PI) / 180), ringC.y - r * Math.cos((deg * Math.PI) / 180)];
  const rows: [number, string, string?][] = [
    [g[0] + 10, 'upper compression ring', 'slanted edge on the upper inner side'],
    [g[1] + 10, 'lower compression ring', 'notch at the lower outer edge'],
  ];
  return (
    <Diagram title="Piston crown with arrow, ring groove stack and gap indexing positions" width={640} height={590}>
      {({ arrowBlue }) => (
        <>
          <g transform={`translate(0 ${top})`}><Art id="piston-rings" {...PISTON} /></g>
          <path d={`M${v.at(58, 0, 0)[0]},${v.at(0, 0, 0)[1] + top} H${v.at(-62, 0, 0)[0]}`} className="dg-flow dg-flow-blue" style={{ strokeWidth: 5 }} markerEnd={`url(#${arrowBlue})`} />
          <Label x={130} y={312} anchor="middle" lines={['arrow on the piston crown', 'toward the flywheel']} size="sm" weight="bold" />

          {/* the slice: a groove for each ring, and the ring in it */}
          <Shaded>
            <Slice metal="aluminum" d={`M${sx},30 H${edge} V${g[0]} H${edge - 40} V${g[0] + 20} H${edge} V${g[1]} H${edge - 40} V${g[1] + 20} H${edge} V${g[2]} H${edge - 40} V${g[2] + 34} H${edge} V256 H${sx} z`} />
            <Slice metal="iron" d={`M${edge - 22},${g[0] + 2} H${edge + 8} V${g[0] + 18} H${edge - 32} V${g[0] + 11} z`} />
            <Slice metal="iron" d={`M${edge - 32},${g[1] + 2} H${edge + 8} V${g[1] + 11} H${edge} V${g[1] + 18} H${edge - 32} z`} />
            <Slice metal="iron" d={`M${edge - 32},${g[2] + 2} H${edge + 8} V${g[2] + 8} H${edge - 32} z`} />
            <Slice metal="blue" d={`M${edge - 32},${g[2] + 10} H${edge + 2} V${g[2] + 24} H${edge - 32} z`} />
            <Slice metal="iron" d={`M${edge - 32},${g[2] + 26} H${edge + 8} V${g[2] + 32} H${edge - 32} z`} />
          </Shaded>
          {/* which groove is which on the piston */}
          {([[RINGS.upper, g[0] + 10], [RINGS.lower, g[1] + 10], [RINGS.expander, g[2] + 17]] as [number[], number][]).map(([[a, b], y]) => {
            const q = at((a + b) / 2);
            return <line key={y} x1={q[0]} y1={q[1]} x2={sx - 4} y2={y} className="dg-none-line" style={{ strokeWidth: 1 }} />;
          })}
          {rows.map(([y, name, note]) => (
            <g key={name}>
              <Leader x1={edge + 4} y1={y} x2={edge + 24} y2={y} />
              <Label x={edge + 30} y={y + 2} weight="bold">{name}</Label>
              <Label x={edge + 30} y={y + 20} size="sm" tone="muted">{note!}</Label>
            </g>
          ))}
          <Leader x1={edge + 5} y1={g[2] + 5} x2={edge + 24} y2={g[2] + 5} />
          <Leader x1={edge + 5} y1={g[2] + 29} x2={edge + 24} y2={g[2] + 5} />
          <Label x={edge + 30} y={g[2] + 8} weight="bold">oil rails</Label>
          <Leader x1={edge - 1} y1={g[2] + 17} x2={edge + 24} y2={g[2] + 34} />
          <Label x={edge + 30} y={g[2] + 40} weight="bold" tone="blue">expander</Label>

          {/* where the gaps go, facing the crown, with the top of the cylinder up */}
          <Label x={ringC.x} y={364} anchor="middle" size="sm" tone="muted">top of the cylinder</Label>
          <Shaded>
            <path d={`${path(ring([ringC.x, ringC.y], ringC.r))} ${path(ring([ringC.x, ringC.y], ringC.r - 18))}`} fillRule="evenodd" fill={fill('steel', 'flat')} stroke="#1d2327" strokeWidth={1.6} />
          </Shaded>
          <line x1={ringC.x - ringC.r - 16} y1={ringC.y} x2={ringC.x + ringC.r + 16} y2={ringC.y} className="dg-axis" />
          {[-5, 5].map((d) => <circle key={d} cx={gap(d)[0]} cy={gap(d)[1]} r={6} className="dg-mark dg-mark-blue" />)}
          {[-60, 60].map((d) => <circle key={d} cx={gap(d)[0]} cy={gap(d)[1]} r={7.5} className="dg-mark" />)}
          <Leader x1={gap(7)[0]} y1={gap(7)[1]} x2={296} y2={392} />
          <Label x={302} y={397} weight="bold" tone="blue">oil rails</Label>
          <Leader x1={gap(60)[0]} y1={gap(60)[1]} x2={296} y2={436} />
          <Label x={302} y={441} weight="bold">compression rings</Label>
          <Label x={302} y={464} size="sm" lines={['just above horizontal', 'about 120 degrees apart']} />
          <path d={`M${gap(-52, 58).join()} A58,58 0 0 1 ${gap(52, 58).join()}`} className="dg-dim" />
        </>
      )}
    </Diagram>
  );
}

/** C3: Cross section showing deck depth, base shim, cylinder, piston and chamber. */
export function DeckDepth() {
  const v = deckView;
  const Z = DECK_Z;
  const p = v.at;
  const right = 400;
  const [chamber, edge, wall, crown, shim] = [p(40, 0, Z.head[0] + 24), p(150, 0, Z.cylinder[1] + 5), p(110, 0, 98), p(0, 0, Z.piston), p(102, 0, 3)];
  const rows: [[number, number], string, 'bold'?][] = [[chamber, 'chamber'], [edge, 'straightedge', 'bold'], [wall, 'cylinder'], [shim, 'base shim', 'bold']];
  const under = p(0, 0, Z.cylinder[1]);
  return (
    <Diagram title="Cross section showing deck depth, base shim, cylinder, piston and chamber" width={600} height={510}>
      {({ arrow }) => (
        <>
          <Art id="deck-depth" {...DECK} />
          <Shaded><v.Box center={[0, 6, Z.cylinder[1] + 5]} size={[310, 10, 10]} metal="blue" /></Shaded>
          {rows.map(([q, name, weight]) => (
            <g key={name}>
              <Leader x1={q[0]} y1={q[1]} x2={right + 12} y2={q[1]} />
              <Label x={right + 18} y={q[1] + 5} weight={weight}>{name}</Label>
            </g>
          ))}
          <Label x={right + 18} y={p(0, 0, Z.head[1])[1] + 4} tone="muted">head</Label>
          <Arrow d={`M${under[0]},${under[1]} V${crown[1] - 1}`} id={arrow} />
          <Leader x1={under[0]} y1={(under[1] + crown[1]) / 2 - 2} x2={right + 12} y2={(under[1] + crown[1]) / 2 + 4} />
          <Label x={right + 18} y={(under[1] + crown[1]) / 2 + 9} weight="bold">depth</Label>
          <Label x={under[0]} y={p(0, 0, 90)[1]} anchor="middle" tone="muted">piston</Label>
          <Label x={right + 18} y={p(0, 0, -30)[1]} tone="muted">case</Label>
          <Label x={20} y={460} weight="bold">Gap = depth plus base shim thickness</Label>
          <Label x={20} y={486}>.040" to .060" on a street engine</Label>
        </>
      )}
    </Diagram>
  );
}

/** C4: Order: ring compressor, cylinder over piston, shim, wrist pin, clip. */
export function InstallOrder() {
  const w = 116;
  const icon = view({ yaw: -24, tilt: 24, scale: 1 });
  const { Round } = icon;
  const { Prism } = solids(icon);
  const Piston = ({ from, to, r }: { from: number; to: number; r: number }) => <Round axis="z" from={from} to={to} r={r} metal="aluminum" />;
  const steps = [
    { name: ['ring compressor'], draw: <><Piston from={-34} to={-16} r={24} /><Round axis="z" from={-16} to={14} r={28} bore={25} /></> },
    { name: ['cylinder', 'over piston'], draw: <><Piston from={-40} to={-14} r={22} />{[-14, -5, 4, 13].map((z) => <g key={z}><Round axis="z" from={z} to={z + 5} r={24} /><Round axis="z" from={z + 5} to={z + 8} r={32} /></g>)}<Round axis="z" from={21} to={29} r={24} bore={20} /></> },
    { name: ['shim'], draw: <Round axis="z" from={-1} to={1} r={38} bore={27} metal="bronze" /> },
    { name: ['wrist pin'], draw: <Round from={-34} to={34} r={13} bore={7} /> },
    { name: ['clip'], draw: <Prism from={-2} to={2} metal="iron" points={[...ring([0, 0], 28, 40, 115, 425), ...ring([0, 0], 23, 40, 425, 115)]} /> },
  ];
  return (
    <Diagram title="Order: ring compressor, cylinder over piston, shim, wrist pin, clip" width={640} height={270}>
      {({ arrow }) => (
        <>
          {steps.map((s, i) => {
            const x = 4 + i * (w + 13);
            return (
              <g key={s.name[0]}>
                <R x={x} y={30} width={w} height={160} rx={6} className="dg-part dg-card" />
                <g transform={`translate(${x + w / 2} 98)`}><Shaded>{s.draw}</Shaded></g>
                <Num x={x + 18} y={30} n={String(i + 1)} />
                <Label x={x + w / 2} y={s.name.length > 1 ? 162 : 170} anchor="middle" size="sm" weight="bold" lines={s.name} />
                {i < steps.length - 1 && <Arrow d={`M${x + w + 1},110 h11`} id={arrow} />}
              </g>
            );
          })}
          <Label x={6} y={222}>Arrow toward the flywheel on all four.</Label>
          <Label x={6} y={246}>Clips seated.</Label>
        </>
      )}
    </Diagram>
  );
}

/** C5: Cylinder cool tin and air path, with the "install before pushrod tubes" callout. */
export function DeflectorTin() {
  const v = tinView;
  const top = 40;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const f = TIN_Y[0];
  /** Down one side of the cylinder, just outside the fins, in the plane at y. */
  const air = (s: 1 | -1, y: number, r: number, end: number) => {
    const arc = Array.from({ length: 17 }, (_x, k) => { const a = ((60 - ((60 - end) * k) / 16) * Math.PI) / 180; return p(s * r * Math.cos(a), y, r * Math.sin(a)); });
    return `M${p(s * r * 0.5, y, 170).join()} L${arc.map((q) => q.map((n) => n.toFixed(1)).join()).join(' L')}`;
  };
  const tin = p(40, f, -TIN_R.tin + 4);
  const fin = p(TIN_R.fin * 0.8, 20, TIN_R.fin * 0.6);
  return (
    <Diagram title="Cylinder with the deflector or cool tin in place and the air path through the fins" height={440}>
      {({ arrowBlue }) => (
        <>
          <g transform={`translate(0 ${top})`}><Art id="deflector-tin" {...TIN} /></g>
          {([[-1, f, 104, -66], [-1, f, 124, 6], [1, TIN_Y[1], 104, 4], [1, TIN_Y[1], 124, 10]] as const).map(([s, y, r, end]) => (
            <path key={`${s}${r}`} d={air(s, y, r, end)} className="dg-flow dg-flow-blue dg-air" style={{ strokeWidth: 3 }} markerEnd={`url(#${arrowBlue})`} />
          ))}
          <Label x={p(0, 0, 172)[0]} y={24} anchor="middle" weight="bold" tone="blue">air path</Label>
          <Label x={p(0, -82, 0)[0]} y={p(0, -82, 0)[1] + 5} anchor="middle" size="sm" tone="inverse">cylinder</Label>
          <Leader x1={fin[0]} y1={fin[1]} x2={372} y2={122} />
          <Label x={378} y={127}>fins</Label>
          <Leader x1={tin[0]} y1={tin[1]} x2={286} y2={408} />
          <Label x={292} y={416} weight="bold">deflector or cool tin</Label>
          <R x={420} y={200} width={204} height={100} rx={6} className="dg-part dg-callout" />
          <Tag x={436} y={230} kind="stop" text="STOP" />
          <Label x={436} y={258} weight="bold" lines={['install before', 'pushrod tubes']} />
        </>
      )}
    </Diagram>
  );
}

/** C7: Eight-nut pattern, both passes, with numbers. */
export function HeadNutPattern() {
  const m = useMetal();
  const Nut = ({ x, y }: { x: number; y: number }) => <P d={path(ring([x, y], 26, 6, 30, 390))} style={m.fill('steel-round')} />;
  const passes = [
    { title: 'Pattern 1, to 7 ft-lb', top: ['7', '5', '6', '8'], bottom: ['4', '2', '1', '3'] },
    { title: 'Pattern 2, to 18 ft-lb', top: ['8', '2', '4', '6'], bottom: ['5', '3', '1', '7'] },
  ];
  return (
    <Diagram title="Eight-nut pattern, both passes, with numbers" height={310}>
      {() => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-round']} />
          {passes.map((p, pi) => {
            const ox = 24 + pi * 312;
            return (
              <g key={p.title}>
                <Label x={ox + 136} y={34} anchor="middle" weight="bold">
                  {p.title}
                </Label>
                <Label x={ox + 136} y={62} anchor="middle" size="sm" tone="muted">
                  top of the engine
                </Label>
                <R x={ox} y={72} width={272} height={170} rx={18} style={m.fill('aluminum-flat')} />
                {p.top.map((n, i) => (
                  <g key={`t${i}`}><Nut x={ox + 46 + i * 60} y={118} /><Num x={ox + 46 + i * 60} y={118} n={n} r={15} tone={pi ? 'blue' : 'ink'} /></g>
                ))}
                {p.bottom.map((n, i) => (
                  <g key={`b${i}`}><Nut x={ox + 46 + i * 60} y={196} /><Num x={ox + 46 + i * 60} y={196} n={n} r={15} tone={pi ? 'blue' : 'ink'} /></g>
                ))}
              </g>
            );
          })}
          <Label x={24} y={270} size="sm" tone="muted">If a nut is over-torqued, loosen all of that head and start the sequence over.</Label>
        </>
      )}
    </Diagram>
  );
}

/** C8: Rocker tip contact pattern: centered, inboard, outboard. The mark is the line the adjuster screw rubs in the Sharpie. */
export function RockerWitness() {
  const v = tipView;
  const top = 56;
  const tips = [
    { label: 'centered', dx: 0, note: ['must be centered'] },
    { label: 'inboard', dx: -20, note: ['change the', 'rocker stand shims'] },
    { label: 'outboard', dx: 20, note: ['change the', 'rocker stand shims'] },
  ];
  const { Trace } = solids(v);
  return (
    <Diagram title="Rocker tip contact pattern: centered, inboard, outboard" height={340}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="rocker-witness" {...TIPS} />
            {tips.map((t, i) => {
              const half = Math.sqrt((TIP_R - 5) ** 2 - (Math.abs(t.dx) + 6) ** 2);
              return (
                <g key={t.label}>
                  <Trace points={ring([TIP_X[i], 0], TIP_R - 3).map(([x, y]): V3 => [x, y, 0])} className="dg-witness" />
                  <Trace points={box2(TIP_X[i] + t.dx - 6, -half, TIP_X[i] + t.dx + 6, half, 6).map(([x, y]): V3 => [x, y, 0])} className="dg-rubbed" />
                </g>
              );
            })}
          </g>
          {tips.map((t, i) => {
            const x = v.at(TIP_X[i], 0, 0)[0];
            return (
              <g key={t.label}>
                <Label x={x} y={42} anchor="middle" weight="bold">{t.label}</Label>
                <Label x={x} y={250} anchor="middle" size="sm" tone={i === 0 ? 'blue' : 'muted'} weight={i === 0 ? 'bold' : undefined} lines={t.note} />
              </g>
            );
          })}
          <Label x={20} y={300} size="sm">Paint each valve tip with a Sharpie.</Label>
          <Label x={20} y={320} size="sm">Inspect the witness mark on each tip.</Label>
        </>
      )}
    </Diagram>
  );
}

/** Four cylinders on the case, from above: 3 and 4 on the left, and 1 and 2 on the right. The fins run across each one. */
function CylinderBlock({ x, y, w, h, side, fill: f }: { x: number; y: number; w: number; h: number; side: 1 | -1; fill: ReturnType<ReturnType<typeof useMetal>['fill']> }) {
  // The fins are on the end next to the case, so the number has a plain place on the head.
  return (
    <>
      <R x={x} y={y + 5} width={w} height={h - 10} rx={6} style={f} />
      {[0, 1, 2, 3].map((k) => <R key={k} x={side > 0 ? x + 4 + k * 8 : x + w - 8 - k * 8} y={y} width={4} height={h} rx={1} style={f} />)}
    </>
  );
}

/** Valve adjustment order 1-4-3-2. */
export function ValveOrder() {
  const m = useMetal();
  const w = 128;
  const cyl: Record<string, { x: number; y: number }> = {
    '3': { x: 180, y: 96 },
    '1': { x: 460, y: 96 },
    '4': { x: 180, y: 226 },
    '2': { x: 460, y: 226 },
  };
  const c = (n: string, dx = 0, dy = 0) => `${cyl[n].x + dx},${cyl[n].y + dy}`;
  return (
    <Diagram title="Valve adjustment order 1-4-3-2" height={430}>
      {({ arrowBlue }) => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-round']} />
          <R x={244} y={44} width={152} height={234} rx={12} style={m.fill('aluminum-flat')} />
          <Label x={320} y={32} anchor="middle" tone="muted">flywheel end</Label>
          <Label x={320} y={300} anchor="middle" tone="muted">pulley end</Label>
          <Label x={40} y={166} anchor="middle" tone="muted">left</Label>
          <Label x={600} y={166} anchor="middle" tone="muted">right</Label>
          {Object.entries(cyl).map(([n, p]) => (
            <g key={n}>
              <CylinderBlock x={p.x - w / 2} y={p.y - 42} w={w} h={84} side={p.x > 320 ? 1 : -1} fill={m.fill('steel-round')} />
              <circle cx={p.x + (p.x > 320 ? 18 : -18)} cy={p.y} r={20} className="dg-part dg-gauge" />
              <Label x={p.x + (p.x > 320 ? 18 : -18)} y={p.y + 8} anchor="middle" size="lg" weight="bold">{n}</Label>
            </g>
          ))}
          {[`M${c('1', -8, 14)} L${c('4', 10, -14)}`, `M${c('4', -18, -24)} L${c('3', -18, 24)}`, `M${c('3', 10, 14)} L${c('2', -10, -14)}`].map((d) => (
            <path key={d} d={d} className="dg-flow dg-flow-blue" style={{ strokeWidth: 3.5 }} markerEnd={`url(#${arrowBlue})`} />
          ))}
          <Label x={20} y={334} weight="bold">Firing order 1-4-3-2</Label>
          <Label x={196} y={334} size="sm" tone="muted">(right and left as seen from the driver's seat)</Label>
          <Label x={20} y={360} size="sm">Rotate the crank pulley 180 degrees between cylinders</Label>
          <Label x={20} y={388} size="sm" weight="bold">intake and exhaust</Label>
          <Label x={156} y={388} size="sm" tone="muted">with a feeler gauge</Label>
          <Label x={20} y={410} size="sm" tone="muted">both valves closed</Label>
        </>
      )}
    </Diagram>
  );
}

/**
 * J1: Distributor drive shaft. Left: seen from above at #1 firing point, slot at
 * right angles to the crankcase split, smaller segment toward the crank pulley
 * (flywheel end left, pulley end right). Right: the stack in the bore, numbered
 * as in J1 (2) washers, (3) drive shaft, (4) spring, (5) distributor.
 */
export function DistDrive() {
  const cx = 110;
  const cy = 210;
  const r = 58;
  const [s0, s1] = [cx + 8, cx + 22]; // the slot is offset toward the pulley
  const y = (x: number) => Math.sqrt(r * r - (x - cx) ** 2);
  const v = driveView;
  const ox = 300;
  const top = 6;
  const { Spring } = solids(v);
  const p = (x: number, z: number): [number, number] => { const q = v.at(x, 0, z); return [q[0] + ox, q[1] + top]; };
  const Z = DRIVE_Z;
  const rows: [string, string, number, number][] = [
    ['5', 'distributor', 14, (Z.dist[0] + Z.dist[1]) / 2],
    ['4', 'small coil|spring', 9, (Z.spring[0] + Z.spring[1]) / 2],
    ['3', 'drive shaft', 16, 120],
    ['2', 'two washers', 36, 4],
  ];
  return (
    <Diagram title="Distributor drive shaft" width={640} height={520}>
      {({ arrow }) => (
        <>
          {/* ---- left: seen from above ---- */}
          <Label x={14} y={30} weight="bold">Seen from above</Label>
          <Label x={14} y={50} size="sm" tone="muted">#1 at firing point</Label>
          <Label x={14} y={84} size="sm" lines={['slot at right angles', 'to the crankcase split', '(parallel to the crank pulley)']} />
          <Leader x1={(s0 + s1) / 2} y1={cy - y(s1) + 12} x2={(s0 + s1) / 2} y2={128} />
          <line x1={10} y1={cy} x2={268} y2={cy} className="dg-split" />
          <Shaded>
            <path d={`M${s0},${cy - y(s0)} A${r},${r} 0 1 0 ${s0},${cy + y(s0)} z`} fill={fill('steel', 'flat')} stroke="#1d2327" strokeWidth={1.6} />
            <path d={`M${s1},${cy - y(s1)} A${r},${r} 0 0 1 ${s1},${cy + y(s1)} z`} fill={fill('blue', 'flat')} stroke="#1d2327" strokeWidth={1.6} />
            <path d={`M${s0},${cy - y(s0)} A${r},${r} 0 0 1 ${s1},${cy - y(s1)} V${cy + y(s1)} A${r},${r} 0 0 1 ${s0},${cy + y(s0)} z`} fill="#23292d" stroke="#1d2327" strokeWidth={1.6} />
            {/* crank pulley, edge on */}
            <path d={`M240,${cy - 70} h7 l4,8 h6 l4,-8 h7 v140 h-7 l-4,-8 h-6 l-4,8 h-7 z`} fill={fill('steel', 'flat')} stroke="#1d2327" strokeWidth={1.6} strokeLinejoin="round" />
          </Shaded>
          <Label x={14} y={296} size="sm" tone="muted">crankcase split</Label>
          <Leader x1={24} y1={cy} x2={24} y2={282} />
          <Label x={254} y={cy - 80} anchor="middle" size="sm">crank pulley</Label>
          <Leader x1={cx + 40} y1={cy + 16} x2={154} y2={312} />
          <Label x={136} y={328} weight="bold" tone="blue">smaller segment</Label>
          <Arrow d={`M${cx + r + 8},${cy + 26} H234`} id={arrow} />
          <Label x={136} y={348} size="sm">toward the crank pulley</Label>
          <Label x={14} y={386} size="sm" tone="muted">flywheel end</Label>
          <Label x={290} y={386} anchor="end" size="sm" tone="muted">pulley end</Label>

          {/* ---- right: the stack in the bore ---- */}
          <line x1={306} y1={20} x2={306} y2={440} className="dg-axis" />
          <g transform={`translate(${ox} ${top})`}>
            <Art id="dist-drive" {...DRIVE} />
            <Spring center={[0, 0, 0]} r={8} from={Z.spring[0] + 1} to={Z.spring[1] - 8} coils={4} wire={3} />
          </g>
          {/* the washers' near edges, on the ledge under the gear */}
          {[1, 6].map((z) => <path key={z} d={`M${p(-37, z).join()} A41.5,10.7 0 0 0 ${p(37, z).join()}`} className="dg-washer" />)}
          <Arrow d={`M${p(0, Z.dist[0] - 6).join()} L${p(0, Z.spring[1] - 2).join()}`} id={arrow} />
          {rows.map(([n, name, x, z]) => {
            const [a, b] = p(x, z);
            const ly = n === '2' ? b + 16 : b;
            return (
              <g key={n}>
                <Leader x1={a} y1={b} x2={514} y2={ly} />
                <Num x={526} y={ly} n={n} r={11} />
                <Label x={542} y={ly + 5} size="sm" weight="bold" lines={name.split('|')} />
                {n === '2' && <Label x={542} y={ly + 23} size="sm" tone="muted">ledge</Label>}
              </g>
            );
          })}
          <Label x={378} y={430} anchor="middle" size="sm" lines={['distributor drive gear', 'on the crank']} />
          <Label x={14} y={478} size="sm">Coat the two washers liberally with grease, slide them down a long screwdriver</Label>
          <Label x={14} y={500} size="sm" weight="bold">They cannot go on the drive shaft first</Label>
        </>
      )}
    </Diagram>
  );
}

/** J5: Ignition and carburetor wiring, redrawn from docs/references/ignition-wiring.jpg. */
export function IgnitionWiring() {
  const m = useMetal();
  return (
    <Diagram title="Ignition and carburetor wiring" width={720} height={400}>
      {() => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-flat', 'blue-round', 'red-side', 'bronze-flat', 'steel-side']} />
          {/* battery */}
          <R x={30} y={170} width={100} height={130} rx={6} style={m.fill('steel-flat')} />
          <Label x={80} y={240} anchor="middle" weight="bold">battery</Label>
          <C cx={58} cy={170} r={8} className="dg-part dg-gauge" />
          <Label x={58} y={196} anchor="middle">+</Label>
          <C cx={102} cy={300} r={8} className="dg-part dg-gauge" />
          <Label x={102} y={288} anchor="middle">-</Label>
          <path d="M102,308 V336 M84,336 H120 M90,343 H114 M96,350 H108" className="dg-wire" />
          <Label x={126} y={348} size="sm">ground</Label>
          {/* battery + to switch to coil + */}
          <path d="M58,162 V110 H150" className="dg-wire" />
          <path d="M154,110 L204,88" className="dg-wire" />
          <C cx={152} cy={110} r={4} className="dg-part dg-slot" />
          <C cx={212} cy={110} r={4} className="dg-part dg-slot" />
          <Label x={182} y={74} anchor="middle" size="sm" weight="bold">ignition switch</Label>
          <path d="M212,110 H310 V162" className="dg-wire" />
          {/* coil */}
          <R x={296} y={178} width={76} height={120} rx={10} style={m.fill('blue-round')} />
          <R x={322} y={152} width={24} height={26} rx={3} className="dg-part dg-slot" />
          <C cx={310} cy={170} r={8} className="dg-part dg-gauge" />
          <C cx={358} cy={170} r={8} className="dg-part dg-gauge" />
          <Label x={296} y={160} anchor="end" weight="bold">+ (15)</Label>
          <Label x={372} y={162} weight="bold">- (1)</Label>
          <Label x={334} y={318} anchor="middle" weight="bold">coil</Label>
          {/* coil + to the choke and the idle cutoff solenoid */}
          <path d="M310,110 H520" className="dg-wire" />
          <path d="M310,110 V50 H680 V110 H660" className="dg-wire" />
          <C cx={310} cy={110} r={4} className="dg-part dg-slot" />
          <R x={550} y={74} width={70} height={84} rx={6} style={m.fill('aluminum-flat')} />
          <R x={520} y={100} width={30} height={20} rx={3} style={m.fill('bronze-flat')} />
          <C cx={640} cy={110} r={20} style={m.fill('steel-flat')} />
          <Label x={585} y={180} anchor="middle" weight="bold">carburetor</Label>
          <Label x={530} y={138} anchor="end" size="sm">idle cutoff solenoid</Label>
          <Label x={650} y={150} anchor="middle" size="sm">choke</Label>
          {/* coil - to the distributor */}
          <path d="M366,170 H430 V300 H518" className="dg-wire dg-wire-green" />
          <Label x={438} y={236} size="sm">green wire</Label>
          <P d="M530,274 V236 h12 v14 h14 v-22 h14 v22 h14 v-14 h12 v38 z" style={m.fill('red-side')} />
          <R x={526} y={274} width={74} height={44} rx={4} style={m.fill('aluminum-flat')} />
          <R x={552} y={318} width={22} height={34} rx={2} style={m.fill('steel-side')} />
          <R x={514} y={293} width={14} height={14} rx={2} className="dg-part dg-slot" />
          <Label x={612} y={300} weight="bold">distributor</Label>
        </>
      )}
    </Diagram>
  );
}

/** K1 and K2: from the 1968-69 factory diagram and the JBugs alternator diagram. */
export function ChargingStartingWiring() {
  const m = useMetal();
  return (
    <Diagram title="Alternator and starter wiring" width={720} height={500}>
      {() => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-flat', 'bronze-flat', 'steel-round']} />
          {/* where the regulator was */}
          <rect x={222} y={186} width={158} height={104} rx={6} className="dg-removed" />
          <Label x={301} y={306} anchor="middle" size="sm" tone="muted">old regulator is removed</Label>
          {/* key-on power to the warning light, and the light to alternator D+ */}
          <path d="M610,62 V30 H300 V60" className="dg-wire" />
          <Label x={455} y={22} anchor="middle" size="sm">power with the key on</Label>
          <path d="M300,96 V208" className="dg-wire dg-wire-blue" />
          <path d="M276,215 H75 V338" className="dg-wire dg-wire-green" />
          <C cx={300} cy={78} r={18} className="dg-part dg-gauge" />
          <path d="M288,66 L312,90 M312,66 L288,90" className="dg-wire" />
          <Label x={272} y={83} anchor="end" weight="bold">warning light</Label>
          <Label x={310} y={150} size="sm">blue wire</Label>
          <Label x={84} y={207} size="sm">green wire</Label>
          {/* the large red wires */}
          <path d="M276,258 H135 V338" className="dg-wire dg-wire-red" />
          <path d="M324,252 H460 V112" className="dg-wire dg-wire-red" />
          <path d="M324,264 H408 V352" className="dg-wire dg-wire-red" />
          <path d="M505,87 H560" className="dg-wire dg-wire-red" />
          <Label x={144} y={250} size="sm">red wire</Label>
          <R x={272} y={207} width={56} height={16} rx={4} style={m.fill('bronze-flat')} />
          <R x={272} y={250} width={56} height={16} rx={4} style={m.fill('bronze-flat')} />
          <Label x={336} y={219} size="sm">splice</Label>
          <Label x={300} y={282} anchor="middle" size="sm">splice</Label>
          {/* switches */}
          <R x={415} y={62} width={90} height={50} rx={6} style={m.fill('steel-flat')} />
          <Label x={460} y={54} anchor="middle" size="sm" weight="bold">light switch</Label>
          <Label x={460} y={92} anchor="middle">30</Label>
          <R x={560} y={62} width={100} height={50} rx={6} style={m.fill('steel-flat')} />
          <Label x={618} y={54} size="sm" weight="bold">ignition switch</Label>
          <Label x={568} y={92}>30</Label>
          <Label x={632} y={104} anchor="middle">50</Label>
          {/* ignition switch 50 to starter 50 */}
          <path d="M632,112 V342" className="dg-wire dg-wire-red" />
          <path d="M632,112 V230" className="dg-wire dg-wire-stripe" />
          <Label x={622} y={172} anchor="end" size="sm">red and black</Label>
          {/* alternator */}
          <R x={40} y={352} width={130} height={92} rx={22} style={m.fill('aluminum-flat')} />
          <C cx={75} cy={346} r={8} className="dg-part dg-gauge" />
          <C cx={135} cy={346} r={8} className="dg-part dg-gauge" />
          <Label x={62} y={340} anchor="end" weight="bold">D+</Label>
          <Label x={148} y={340} weight="bold">B+</Label>
          <Label x={105} y={404} anchor="middle" weight="bold">alternator</Label>
          {/* battery */}
          <path d="M416,360 H548" className="dg-wire dg-wire-cable" />
          <R x={290} y={368} width={140} height={76} rx={6} style={m.fill('steel-flat')} />
          <C cx={408} cy={360} r={9} className="dg-part dg-gauge" />
          <Label x={408} y={386} anchor="middle">+</Label>
          <C cx={316} cy={444} r={8} className="dg-part dg-gauge" />
          <Label x={316} y={432} anchor="middle">-</Label>
          <Label x={360} y={412} anchor="middle" weight="bold">battery</Label>
          <path d="M316,452 V470 M298,470 H334 M304,477 H328 M310,484 H322" className="dg-wire" />
          <Label x={342} y={482} size="sm">ground</Label>
          <Label x={484} y={348} anchor="middle" size="sm">black cable</Label>
          {/* starter */}
          <R x={548} y={346} width={110} height={34} rx={6} style={m.fill('steel-round')} />
          <R x={536} y={380} width={150} height={64} rx={12} style={m.fill('steel-round')} />
          <C cx={552} cy={360} r={8} className="dg-part dg-gauge" />
          <C cx={632} cy={346} r={6} className="dg-part dg-gauge" />
          <Label x={568} y={368} weight="bold">30</Label>
          <Label x={644} y={340} weight="bold">50</Label>
          <Label x={611} y={418} anchor="middle" weight="bold">starter</Label>
        </>
      )}
    </Diagram>
  );
}

/** Firing order: the engine and the distributor cap, both from above. Cylinders are placed as in ValveOrder. */
export function FiringOrder() {
  const m = useMetal();
  const cyl = [
    { n: '1', x: 245, y: 130, fires: 'fires first' },
    { n: '4', x: 79, y: 260, fires: 'fires second' },
    { n: '3', x: 79, y: 130, fires: 'fires third' },
    { n: '2', x: 245, y: 260, fires: 'fires fourth' },
  ];
  const cap = { x: 462, y: 195 };
  // Clockwise from the #1 mark.
  const posts = [
    { n: '1', dx: -46, dy: -46 },
    { n: '4', dx: 46, dy: -46 },
    { n: '3', dx: 46, dy: 46 },
    { n: '2', dx: -46, dy: 46 },
  ];
  return (
    <Diagram title="Firing order 1-4-3-2" width={600} height={365}>
      {({ arrowBlue }) => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-flat', 'red-flat']} />
          <Label x={162} y={30} anchor="middle" weight="bold">engine</Label>
          <Label x={162} y={62} anchor="middle" size="sm" tone="muted">flywheel end</Label>
          <Label x={162} y={332} anchor="middle" size="sm" tone="muted">pulley end</Label>
          <Label x={79} y={199} anchor="middle" size="sm" tone="muted">left</Label>
          <Label x={245} y={199} anchor="middle" size="sm" tone="muted">right</Label>
          <R x={132} y={78} width={60} height={234} rx={8} style={m.fill('aluminum-flat')} />
          {cyl.map((c) => (
            <g key={c.n}>
              <R x={c.x - 53} y={c.y - 42} width={106} height={84} rx={10} style={m.fill('steel-flat')} />
              <Label x={c.x} y={c.y + 4} anchor="middle" size="lg" weight="bold">{c.n}</Label>
              <Label x={c.x} y={c.y + 27} anchor="middle" size="sm">{c.fires}</Label>
            </g>
          ))}
          <Label x={cap.x} y={30} anchor="middle" weight="bold">distributor cap</Label>
          <C cx={cap.x} cy={cap.y} r={92} style={m.fill('red-flat')} />
          <path d={`M${cap.x - 72},${cap.y - 72} l14,14`} className="dg-arm" />
          <Leader x1={cap.x - 70} y1={cap.y - 70} x2={cap.x - 96} y2={cap.y - 104} />
          <Label x={cap.x - 98} y={cap.y - 110} anchor="middle" size="sm" weight="bold">#1 mark</Label>
          {posts.map((p) => (
            <g key={p.n}>
              <C cx={cap.x + p.dx} cy={cap.y + p.dy} r={22} className="dg-part dg-gauge" />
              <Label x={cap.x + p.dx} y={cap.y + p.dy + 7} anchor="middle" size="lg" weight="bold">{p.n}</Label>
            </g>
          ))}
          <C cx={cap.x} cy={cap.y} r={17} className="dg-part dg-slot" />
          <Label x={cap.x} y={cap.y + 118} anchor="middle" size="sm">coil wire in the center</Label>
          <path d={`M${cap.x + 40},${cap.y - 104} A112,112 0 0 1 ${cap.x + 104},${cap.y + 40}`} className="dg-flow dg-flow-blue" markerEnd={`url(#${arrowBlue})`} />
          <Label x={cap.x + 128} y={cap.y - 92} anchor="end" size="sm" tone="blue">clockwise</Label>
          <Label x={26} y={354} size="sm" tone="muted">(right and left as seen from the driver's seat)</Label>
        </>
      )}
    </Diagram>
  );
}
