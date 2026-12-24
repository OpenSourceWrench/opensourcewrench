import { path, view, type V3 } from '../../../scripts/diagram-art';
import { HALF, halfView, LIFT, PORT_Y, PORTS, RELIEF, reliefView, SADDLE, SADDLES, TANGS, tangViews } from './art-case';
import { boltEnd, BOLTS, CAM_GEAR, CLEAR, clearView, CRANK_GEAR, onCrankGear, onRod, SWING, TIMING, timingView, WALL } from './art-crank';
import { Arrow, Art, BEARING_TYPE, Diagram, Label, Leader, Num, P, R, Tag } from './kit';
import { ring, Shaded, solids, useMetal, type P2 } from './solids';

/** B3 (3) galley plug locations by face (Bob Hoover, late case). */
const GALLEY = [
  { face: 'pulley end', x: 20, y: 676, lines: ['the small plug on the #4 main bearing gallery', 'two 14mm plugs on the main oil gallery', 'the 12mm plug on the oil cooler gallery'] },
  { face: 'top', x: 20, y: 764, lines: ['the 12mm plug beside', 'the oil pressure switch boss'] },
  { face: 'left side', x: 336, y: 676, lines: ['the small plug between the #3 and #4', 'cylinder spigot bores'] },
  { face: 'flywheel end', x: 336, y: 746, lines: ['two small plugs for the lifter galleries', 'the 14mm plug at the end', 'of the main oil gallery', 'the small plug below it', 'to the oil pressure control valve'] },
];

/**
 * B3: The bottom of the case with the two relief ports, plus each port's stack in assembly order
 * (parts list p.67: piston, spring, sealing washer, plug), and a cut-open piston with its spring.
 */
export function CaseBottomRelief() {
  const v = reliefView;
  const { Spring } = solids(v);
  const text = [
    { side: 'flywheel side', spring: ['shorter spring', '111115425A, 15 x 32.3'], left: false },
    { side: 'oil pump side', spring: ['longer spring', '111115421A, 15.3 x 82'], left: true },
  ];
  // The cut-open piston, much larger. Down is away from the case, as in the stacks.
  const cv = view({ yaw: 0, tilt: -14, scale: 1.7, x: 86, y: 470 });
  const cut = solids(cv);
  const closed = cv.at(0, 0, 0);
  const rim = cv.at(17, 0, -39);
  return (
    <Diagram title="Bottom view of the case with the two relief ports" width={640} height={870}>
      {({ arrow }) => (
        <>
          <g transform="translate(0 24)">
            <Art id="case-bottom-relief" {...RELIEF} />
            {PORTS.map((p) => <Spring key={p.x} center={[p.x, PORT_Y, 0]} r={11.5} from={p.piston[1] - 2} to={p.end + 2} coils={Math.round(p.spring / 11)} wire={3} />)}
          </g>
          <Label x={320} y={18} anchor="middle" tone="muted">bottom view of the case</Label>
          {PORTS.map((p, i) => {
            const t = text[i];
            const [px, top] = v.at(p.x, PORT_Y, 0);
            const y = (z: number) => v.at(p.x, PORT_Y, z)[1] + 24;
            const lx = px + (t.left ? -36 : 36);
            const anchor = t.left ? 'end' : 'start';
            return (
              <g key={t.side}>
                <Label x={lx} y={top + 29} anchor={anchor} weight="bold">{t.side}</Label>
                <Arrow d={`M${px},${y(p.piston[0]) - 8} V${y(0) + 14}`} id={arrow} />
                <Label x={lx} y={y(p.piston[0]) + 12} size="sm" anchor={anchor} lines={['relief pistons', '113115411, 16 x 19']} />
                <Label x={lx} y={y((p.piston[1] + p.end) / 2) + (i ? 0 : 6)} size="sm" anchor={anchor} lines={t.spring} weight="bold" />
                <Label x={lx} y={y(p.washer[0]) + (i ? 6 : 14)} size="sm" anchor={anchor} lines={['M18 x 1.5', 'C 18 x 22 sealing washers']} />
              </g>
            );
          })}

          {/* the piston, cut open, with the spring on its rim */}
          <Label x={20} y={440} weight="bold">relief pistons</Label>
          <Shaded>
            <cut.Turn half profile={[[0, 0], [20, 0], [20, -40], [14, -40], [14, -7], [0, -7]]} metal="steel" />
            <cut.Spring center={[0, 0, 0]} r={16.5} from={-43} to={-76} coils={3} wire={4.5} />
          </Shaded>
          <Leader x1={closed[0]} y1={closed[1] + 6} x2={142} y2={474} />
          <Label x={148} y={472} size="sm" lines={['the closed end', 'goes in first']} />
          <Leader x1={rim[0]} y1={rim[1]} x2={142} y2={536} />
          <Label x={148} y={534} size="sm" lines={['the spring sits', 'on the rim']} />

          {/* standard pump in a case tapped for full-flow */}
          <R x={300} y={462} width={326} height={104} rx={6} className="dg-part dg-card" />
          <Label x={316} y={488} weight="bold">With the standard pump</Label>
          <Label x={316} y={518} size="sm" lines={['oil pump outlet port', 'full-flow filter return']} />
          <Label x={490} y={518} size="sm" weight="bold" lines={['must be open', 'is plugged']} />

          {/* galley plugs: none are on the bottom face, so list them by face */}
          <Label x={20} y={634} weight="bold">galley plug locations</Label>
          <Label x={196} y={634} size="sm" tone="muted">ten on a late case</Label>
          <path d="M20,646 H620" className="dg-bracket" />
          {GALLEY.map((g) => (
            <g key={g.face}>
              <Label x={g.x} y={g.y} size="sm" weight="bold">{g.face}</Label>
              <Label x={g.x} y={g.y + 18} size="sm" lines={g.lines} />
            </g>
          ))}
        </>
      )}
    </Diagram>
  );
}

/** B4: Top view of the left half with bearing positions 1 to 4, dowel pin locations and the thrust surface. */
export function CaseTopLeft() {
  const v = halfView;
  const { Round } = v;
  const { Trace } = solids(v);
  const top = 26;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const [one, two] = SADDLES;
  /** A thrust surface: the band around the saddle, on one side of its web. */
  const band = (x: number): V3[] => [...ring([0, 0], one.r, 24, 0, -180).map(([y, z]): V3 => [x, y, z]), ...ring([0, 0], one.r + 12, 24, -180, 0).map(([y, z]): V3 => [x, y, z])];
  const pins = SADDLES.map((s) => ({ ...s, tip: p(s.x + s.pin, 0, -s.r / 4) }));
  const thrust = p(one.x + one.w / 2, -one.r - 6, -8);
  const split = [v.at(two.x - 27, -two.r + 2, LIFT), v.at(two.x + 27, -two.r + 2, LIFT)];
  return (
    <Diagram title="Top view of the left half with bearing positions 1 to 4" height={530}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="case-top-left" {...HALF} />
            <Shaded>{SADDLES.map((s) => <Round key={s.n} axis="z" center={[s.x + s.pin, 0, 0]} from={-s.r * 0.72} to={-s.r / 4} r={4.5} metal="black" />)}</Shaded>
            {/* thrust surface, on both sides of the #1 saddle */}
            <Trace points={band(one.x + one.w / 2)} className="dg-part dg-blue" />
            <Trace closed={false} points={[[one.x - one.w / 2, one.r + 12, 0], ...ring([0, 0], one.r, 12, 0, -50).map(([y, z]): V3 => [one.x - one.w / 2, y, z])]} className="dg-thrust" style={{ fill: 'none' }} />
            <Trace closed={false} points={[[one.x - one.w / 2, -one.r, 0], [one.x - one.w / 2, -one.r - 12, 0]]} className="dg-thrust" />
            <path d={`M${split.map((q) => q.join()).join(' L')}`} fill="none" className="dg-splitline" style={{ strokeWidth: 1.6, strokeDasharray: '6 3' }} />
          </g>
          <Label x={12} y={26} weight="bold">left half</Label>
          <Label x={12} y={46} size="sm" tone="muted">studs facing up</Label>
          {SADDLES.map((s) => {
            const [x, y] = p(s.x, 0, LIFT + s.r + (s.n === '#2' ? 13 : 0));
            return (
              <g key={s.n}>
                <Label x={x + 6} y={y - 30} anchor="middle" weight="bold">{s.n}</Label>
                <Label x={x + 6} y={y - 12} anchor="middle" size="sm" tone="muted">{BEARING_TYPE[s.n]}</Label>
              </g>
            );
          })}
          <Leader x1={thrust[0]} y1={thrust[1]} x2={64} y2={404} />
          <Label x={12} y={422} weight="bold" tone="blue">thrust surface</Label>
          <Leader x1={pins[1].tip[0]} y1={pins[1].tip[1]} x2={206} y2={452} />
          <Label x={176} y={470} weight="bold">dowel pin</Label>
          {[2, 3].map((i) => <Leader key={i} x1={pins[i].tip[0]} y1={pins[i].tip[1]} x2={i === 2 ? 352 : 366} y2={484} />)}
          <Label x={300} y={502} size="sm">offset toward the flywheel</Label>
          <Label x={12} y={520} tone="muted">flywheel end</Label>
          <Label x={632} y={446} anchor="end" tone="muted">pulley end</Label>
        </>
      )}
    </Diagram>
  );
}

/** B5: Cross section showing the rod bolt heads and nuts swinging past the case wall. */
export function RodClearance() {
  const v = clearView;
  const { Prism, Trace } = solids(v);
  const top = 40;
  const p = (q: P2, y = -14): [number, number] => { const r = v.at(q[0], y, q[1]); return [r[0], r[1] + top]; };
  const head = p(onRod(BOLTS.head, BOLTS.up));
  const nut = p(onRod(BOLTS.nut, BOLTS.up));
  const wall = p([-(WALL.r + WALL.thick / 2) * 0.9, (WALL.r + WALL.thick / 2) * 0.43], -34);
  const turn = [212, 176].map((d) => p([(SWING + 14) * Math.cos((d * Math.PI) / 180), (SWING + 14) * Math.sin((d * Math.PI) / 180)]));
  return (
    <Diagram title="Cross section showing rod bolt head swing against the case wall" height={440}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="rod-clearance" {...CLEAR} />
            <Shaded>
              {[-1, 1].flatMap((d) => [[BOLTS.nut - 4, -22], [22, BOLTS.head + 4]].map(([a, b]) => <Prism key={`${d}${a}`} points={boltEnd(a, b, d * BOLTS.up)} from={-9} to={9} metal="blue" />))}
            </Shaded>
            {/* where the cap meets the rod, at the top and the bottom of the big end */}
            {[1, -1].map((d) => {
              const [a, b, c] = [onRod(0, d * 26), onRod(0, d * 40)].flatMap((q, k) => (k ? [v.at(q[0], -14, q[1]), v.at(q[0], 14, q[1])] : [v.at(q[0], -14, q[1])]));
              return <path key={d} d={`M${a.join()} L${b.join()}${d > 0 ? ` L${c.join()}` : ''}`} fill="none" stroke="#1d2327" strokeWidth={2} />;
            })}
            <Trace points={v.circle('y', [0, 0, 0], () => SWING).map((_q, k): V3 => { const a = (k / 72) * 2 * Math.PI; return [SWING * Math.cos(a), -14, SWING * Math.sin(a)]; })} className="dg-path" />
          </g>
          <Arrow d={`M${turn[0].join()} Q${(turn[0][0] + turn[1][0]) / 2 - 8},${(turn[0][1] + turn[1][1]) / 2 + 3} ${turn[1].join()}`} id={arrow} />
          <Leader x1={nut[0]} y1={nut[1]} x2={330} y2={30} />
          <Leader x1={head[0]} y1={head[1]} x2={350} y2={30} />
          <Label x={340} y={22}>rod bolt heads and nuts</Label>
          <Leader x1={wall[0]} y1={wall[1]} x2={56} y2={42} />
          <Label x={12} y={34}>case wall</Label>
          <Label x={p([0, -74])[0]} y={p([0, -62])[1]} anchor="middle" size="sm" tone="muted">full stroke</Label>
          <Label x={12} y={398} weight="bold">must clear the case at full stroke</Label>
          <Label x={12} y={426}>No contact.</Label>
          <Tag x={120} y={425} kind="stop" text="STOP" />
          <Label x={172} y={426}>if there is contact</Label>
        </>
      )}
    </Diagram>
  );
}

/** B6: Timing mark close-up: one dot on the cam gear centered between two punch marks on the crank gear. */
export function CamTiming() {
  const v = timingView;
  const top = 10;
  const step = 180 / CRANK_GEAR.teeth;
  const p = (q: V3): [number, number] => { const r = v.at(...q); return [r[0], r[1] + top]; };
  const punch = [step, -step].map((d) => [onCrankGear(CRANK_GEAR.r - 18, d), onCrankGear(CRANK_GEAR.r - 3, d)].map(p));
  const dot = p([CAM_GEAR.x - CAM_GEAR.r + 13, -14, 0]);
  const cg = p([0, -14, -CRANK_GEAR.r]);
  // The cam gear is cut off along a break line, from a gap between two teeth at the top to one at the bottom.
  const gap = (deg: number, r: number) => p([CAM_GEAR.x + r * Math.cos((deg * Math.PI) / 180), -14, r * Math.sin((deg * Math.PI) / 180)]);
  const root = CAM_GEAR.r - CAM_GEAR.tooth;
  const [b0, b1] = [gap(135, root), gap(225, root)];
  const middle = (b0[1] + b1[1]) / 2;
  const breakLine = `C${b0[0] + 60},${b0[1] + 30} ${b0[0] + 70},${b0[1] + 90} ${b0[0] + 82},${middle - 40} S${b0[0] + 150},${middle + 30} ${b0[0] + 112},${middle + 90} S${b1[0] + 70},${b1[1] - 20} ${b1.join()}`;
  return (
    <Diagram title="Timing mark close-up" width={600} height={470}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}><Art id="cam-timing" {...TIMING} /></g>
          <path d={`M${b0.join()} ${breakLine} L${gap(225, 400).join()} H640 V-40 H${gap(135, 400)[0]} z`} fill="#fff" />
          <path d={`M${b0.join()} ${breakLine}`} fill="none" stroke="#23292d" strokeWidth={1.6} />
          {punch.map(([a, b]) => <path key={a.join()} d={`M${a.join()} L${b.join()}`} className="dg-punch" style={{ strokeWidth: 5 }} />)}
          <circle cx={dot[0]} cy={dot[1]} r={5.5} className="dg-mark" />
          <Leader x1={dot[0]} y1={dot[1]} x2={304} y2={31} />
          <line x1={304} y1={31} x2={216} y2={31} className="dg-leaderline" />
          <Label x={14} y={36} weight="bold" lines={['one dot on the cam gear', 'centered between']} />
          {punch.map(([a]) => <Leader key={a.join()} x1={a[0]} y1={a[1]} x2={302} y2={438} />)}
          <Label x={14} y={444} weight="bold">two punch marks on the crank gear</Label>
          <Label x={cg[0]} y={cg[1] + 22} anchor="middle" tone="muted">crank gear</Label>
          <Label x={584} y={middle + 6} anchor="end" tone="muted">cam gear</Label>
        </>
      )}
    </Diagram>
  );
}

/** A hex nut from its end, under a number. */
const hexNut = (x: number, y: number, r: number) => path(ring([x, y], r, 6, 30, 390));

/** B7: Case nut sequence with positions numbered and the cam studs marked. */
export function CaseNutSequence() {
  const m = useMetal();
  const top = ['4', '2', '5'];
  const bottom = ['6', '1', '3'];
  const xs = [180, 320, 460];
  const perimeter: [number, number][] = [
    [56, 72], [56, 252], [124, 56], [516, 56], [584, 72], [584, 252], [124, 268], [516, 268], [320, 54], [320, 270],
  ];
  const cam: [number, number][] = [[526, 206], [546, 240]];
  const Nut = ({ x, y, r }: { x: number; y: number; r: number }) => <P d={hexNut(x, y, r)} style={m.fill('steel-round')} />;
  return (
    <Diagram title="Case nut sequence" height={400}>
      {() => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-round']} />
          <R x={36} y={36} width={568} height={250} rx={28} style={m.fill('aluminum-flat')} />
          {perimeter.map(([x, y]) => <Nut key={`${x}${y}`} x={x} y={y} r={8} />)}
          {[top, bottom].map((row, k) => row.map((n, i) => (
            <g key={n}>
              <Nut x={xs[i]} y={k ? 208 : 114} r={29} />
              <Num x={xs[i]} y={k ? 208 : 114} n={n} r={17} />
            </g>
          )))}
          {/* two cam stud nuts, low at the flywheel end */}
          {cam.map(([x, y]) => <g key={y}><Nut x={x} y={y} r={15} /><Num x={x} y={y} n="" tone="outline" r={7} /></g>)}
          <Label x={36} y={26} weight="bold">right half</Label>
          <Label x={604} y={26} anchor="end" tone="muted">case top up</Label>
          <Label x={36} y={306} tone="muted">pulley end</Label>
          <Label x={604} y={306} anchor="end" tone="muted">flywheel end</Label>

          <Nut x={46} y={344} r={13} />
          <Num x={46} y={344} n="" tone="outline" r={6} />
          <Label x={66} y={341} size="sm" weight="bold">cam stud nuts</Label>
          <Label x={66} y={358} size="sm" lines={['13mm', 'to 14']} />
          <Nut x={232} y={344} r={15} />
          <Num x={232} y={344} n="" r={8} />
          <Label x={254} y={341} size="sm" weight="bold">main nuts</Label>
          <Label x={254} y={358} size="sm">in stages</Label>
          <Nut x={396} y={342} r={8} />
          <Label x={412} y={341} size="sm" weight="bold">perimeter nuts and bolts</Label>
          <Label x={412} y={358} size="sm">to 14</Label>
        </>
      )}
    </Diagram>
  );
}

/** B4: the gear-end cam saddle when only one case half has a notch for the bearing tang. */
export function CamBearingTangs() {
  const top = 82;
  const { r, front } = SADDLE;
  /** A flat shape on the end face of a half, at the top left of its saddle. */
  const flat = (v: (typeof tangViews)[number], x0: number, x1: number, z0: number, z1: number) => path(([[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as P2[]).map(([x, z]) => v.at(x, front, z)));
  const [a, b] = tangViews;
  const p = (v: typeof a, x: number, z: number): [number, number] => { const q = v.at(x, front, z); return [q[0], q[1] + top]; };
  const tang = p(a, -r - 10, -6);
  const notch = p(a, -r - 14, -18);
  const flush = p(b, -r - 2, -6);
  return (
    <Diagram title="Gear-end cam saddle when only one half has a notch for the tang" width={640} height={390}>
      {() => (
        <>
          <Label x={320} y={30} anchor="middle" size="lg" weight="bold">gear-end saddle</Label>
          <g transform={`translate(0 ${top})`}>
            <Art id="cam-bearing-tangs" {...TANGS} />
            <Shaded>
              {/* the notch, cut into the saddle's edge, and the tang in it */}
              <a.Box center={[-r - 13, front + 10, -11]} size={[26, 20, 22]} metal="rubber" />
              <a.Box center={[-r - 9, front + 10, -5.5]} size={[25, 20, 11]} metal="blue" />
            </Shaded>
            <path d={flat(b, -r - 22, -r, -11, 0)} className="dg-ghost" />
          </g>
          <Leader x1={tang[0]} y1={tang[1]} x2={64} y2={88} />
          <Label x={60} y={78} anchor="middle" weight="bold" tone="blue">tang</Label>
          <Leader x1={notch[0]} y1={notch[1]} x2={56} y2={222} />
          <Label x={34} y={242}>notch</Label>
          <Leader x1={flush[0]} y1={flush[1]} x2={390} y2={88} />
          <Label x={400} y={78} anchor="middle" weight="bold" tone="blue">flush with its back</Label>
          <Label x={150} y={342} anchor="middle" weight="bold" lines={['the shell for that half', 'keeps its tang']} />
          <Label x={466} y={342} anchor="middle" weight="bold" lines={['file the tang off', 'the other shell']} />
        </>
      )}
    </Diagram>
  );
}
