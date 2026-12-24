import { outline, path } from '../../../scripts/diagram-art';
import {
  BORE_X, CAP, CAP_X, CAPS, capsView, GEARS, HEAD, HEAD_COLS, HEAD_EDGE_COLS, HEAD_ROW_Y, HEAD_TOP, headView, LAYOUT, layoutView, onGear, PULLEY,
  ROW, ROW_X, rowView, SPRING, TIMING, timingView, toward, VALVE_TOP, VALVE_X, type GearSpec,
} from './art';
import { Arrow, Art, C, Diagram, Label, Leader, Num } from './kit';

/** Front to back, as the Pisces book lists them on p.22. */
export const VALVES = ['E', 'I', 'I', 'E', 'E', 'I', 'I', 'E'] as const;
export const FIRING_ORDER = '1-3-4-2';

/**
 * The TM's Figure 3-76 (p.3-126), turned round 180 degrees so the front is on the left like the
 * other diagrams. Rows from top to bottom; null leaves a gap. The fourth row sits between the columns.
 */
export const HEAD_BOLT_ROWS: (number | null)[][] = [
  [17, 9, 3, 8, 16],
  [18, 10, 1, 7, 15],
  [19, 11, 2, 6, 14],
];
export const HEAD_BOLT_EDGE = [12, 4, 5, 13];

/** The TM's Figure 3-95 (p.3-145), front on the left: the two bolts of each cap, No. 1 to No. 5. */
export const MAIN_CAP_BOLTS: [number, number][] = [
  [8, 7],
  [4, 3],
  [1, 2],
  [5, 6],
  [9, 10],
];

/** A valve's letter: E in red for exhaust, I in blue for intake. */
function ValveTag({ x, y, v, r = 12 }: { x: number; y: number; v: string; r?: number }) {
  return (
    <g>
      <C cx={x} cy={y} r={r} className={v === 'E' ? 'dg-part dg-callout' : 'dg-part dg-hl'} />
      <Label x={x} y={y + 5.6} anchor="middle" weight="bold">{v}</Label>
    </g>
  );
}

/** Category A: the engine from above, with the valves lifted out over their cylinders. */
export function EngineLayout() {
  const { at } = layoutView;
  // Clockwise seen from the front: over the top, and down on the side toward you.
  const turn = Array.from({ length: 25 }, (_x, i) => {
    const q = ((-110 + i * 9) * Math.PI) / 180;
    const [x, y] = at(PULLEY.x - 30, -Math.sin(q) * (PULLEY.r + 6), PULLEY.z + Math.cos(q) * (PULLEY.r + 6));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <Diagram title="The C240 from above: cylinder numbers, valves, and firing order" width={640} height={440}>
      {({ arrowBlue }) => (
        <>
          <Art id="engine-layout" y={14} {...LAYOUT} />
          <g transform="translate(0 14)">
            {VALVE_X.map((vx, i) => {
              const [x, y] = at(vx, 0, VALVE_TOP);
              return <ValveTag key={i} x={x} y={y - 14} v={VALVES[i]} />;
            })}
            {BORE_X.map((bx, i) => {
              const [x, y] = at(bx, 0, 0);
              return <Label key={i} x={x} y={y + 6} anchor="middle" weight="bold" tone="inverse">{`No. ${i + 1}`}</Label>;
            })}
            <Arrow d={`M${turn.join(' L')}`} id={arrowBlue} className="dg-flow dg-flow-blue dg-turn" />
          </g>
          <Label x={14} y={160} lines={['front', 'pulley end']} tone="muted" />
          <Label x={626} y={352} anchor="end" tone="muted">flywheel end</Label>
          <Label x={14} y={404} lines={['turns clockwise,', 'seen from the front']} />
          <Label x={188} y={404} weight="bold">firing order 1-3-4-2</Label>
          <ValveTag x={390} y={399} v="E" />
          <Label x={407} y={404}>exhaust</Label>
          <ValveTag x={496} y={399} v="I" />
          <Label x={513} y={404}>intake</Label>
        </>
      )}
    </Diagram>
  );
}

/** B5: the main caps from below, with the TM's bolt order. */
export function MainCaps() {
  const { at, circle } = capsView;
  const Y = 44;
  /** The half of a thrust bearing you can see, standing at x along the crank. */
  const thrust = (x: number) => {
    const arc = (d: number) => circle('x', [x + d, 0, 0], () => 29, 48).slice(0, 25);
    return outline([...arc(-3), ...arc(3)]);
  };
  return (
    <Diagram title="The five main caps from below, which way they face, and the order to tighten their bolts" width={640} height={404}>
      {({ arrow }) => {
        const label = (i: number) => {
          const [x, y] = at(CAP_X[i], 95, 0);
          return [x, y + Y] as const;
        };
        const ends = [-25, 25].map((x) => at(x, -24, 6));
        const [lx, ly] = at(CAP_X[1], -77, 10);
        return (
          <>
            <Art id="main-caps" y={Y} {...CAPS} />
            <g transform={`translate(0 ${Y})`}>
              {[-25, 25].map((x) => <path key={x} d={path(thrust(x))} className="dg-part dg-blue" />)}
              {MAIN_CAP_BOLTS.map((pair, i) => (
                <g key={i}>
                  {pair.map((n, k) => {
                    const [x, y] = at(CAP_X[i], k ? -CAP.bolt : CAP.bolt, CAP.top + 13);
                    return <Num key={n} x={x} y={y} n={String(n)} r={11} />;
                  })}
                  <Arrow d={`M${at(CAP_X[i] + 15, 0, CAP.top).join(',')} L${at(CAP_X[i] - 17, 0, CAP.top).join(',')}`} id={arrow} className="dg-flow dg-turn" />
                </g>
              ))}
            </g>
            {CAP_X.map((_x, i) => {
              const [x, y] = label(i);
              return <Label key={i} x={x} y={y - 12} anchor="middle" weight="bold">{`No. ${i + 1}`}</Label>;
            })}
            <Label x={14} y={26} lines={['front', 'pulley end']} tone="muted" />
            <Label x={626} y={26} anchor="end" tone="muted">flywheel end</Label>
            <Leader x1={lx} y1={ly + Y} x2={lx - 60} y2={336} />
            <Label x={14} y={352} lines={['lettered cap at No. 2', 'arrows to the front']} />
            {ends.map(([x, y], k) => <Leader key={k} x1={x} y1={y + Y} x2={k ? 374 : 310} y2={336} />)}
            <Label x={336} y={352} anchor="middle" tone="blue" lines={['thrust bearings', 'at the center main']} />
            <Label x={478} y={352} lines={['arch gaskets on', 'No. 1 and No. 5']} />
          </>
        );
      }}
    </Diagram>
  );
}

/** C4: the head bolt order. */
export function HeadBolts() {
  const Y = 44;
  const spot = (x: number, r: number) => {
    const [a, b] = headView.at(x, HEAD_ROW_Y[r], HEAD_TOP + 13);
    return { x: a, y: b + Y };
  };
  return (
    <Diagram title="The order to tighten the 19 head bolts, from the middle out" width={640} height={374}>
      {() => (
        <>
          <Art id="head-bolts" y={Y} {...HEAD} />
          {HEAD_BOLT_ROWS.map((row, r) => row.map((n, c) => (n === null ? null : <Num key={`${r}-${c}`} {...spot(HEAD_COLS[c], r)} n={String(n)} r={12.5} />)))}
          {HEAD_BOLT_EDGE.map((n, c) => <Num key={`e${c}`} {...spot(HEAD_EDGE_COLS[c], 3)} n={String(n)} r={12.5} tone="outline" />)}
          <Label x={14} y={22} lines={['front', 'pulley end']} tone="muted" />
          <Label x={626} y={22} anchor="end" tone="muted">flywheel end</Label>
          <Label x={48} y={340} lines={['Tighten in this order, every bolt to the first step,', 'then every bolt to the second step.']} />
        </>
      )}
    </Diagram>
  );
}

/** Category D: which gear meets which, and the marks that line up. */
export function TimingMarks() {
  const { crank, idler, camshaft, pump } = GEARS;
  // Each pair's marks face each other on the line between the two gears.
  const marks: { on: GearSpec; to: GearSpec; text: string }[] = [
    { on: crank, to: idler, text: 'X-X' },
    { on: idler, to: crank, text: 'X' },
    { on: idler, to: camshaft, text: 'Y' },
    { on: camshaft, to: idler, text: 'Y-Y' },
    { on: camshaft, to: pump, text: 'Z-Z' },
    { on: pump, to: camshaft, text: 'Z' },
  ];
  const name = (g: GearSpec, dz: number) => {
    const [x, y] = timingView.at(g.x, 0, g.z + dz);
    return { x, y };
  };
  return (
    <Diagram title="The timing gears seen from the front, and the marks that must meet" width={640} height={430}>
      {() => (
        <>
          <Art id="timing-marks" {...TIMING} />
          {marks.map(({ on, to, text }) => {
            const deg = toward(on, to);
            const [x, y] = onGear(on, deg, on.r - 11);
            const [lx, ly] = onGear(on, deg, on.r - 31);
            return (
              <g key={text}>
                <circle cx={x} cy={y} r={4.5} className="dg-mark" />
                <Label x={lx} y={ly + 5} anchor="middle" tone="blue" weight="bold">{text}</Label>
              </g>
            );
          })}
          <Label {...name(crank, -42)} anchor="middle" weight="bold">crank gear</Label>
          <Label {...name(idler, 32)} anchor="middle" weight="bold">idler gear</Label>
          <Label {...name(camshaft, 40)} anchor="middle" weight="bold">camshaft gear</Label>
          <Label {...name(pump, -82)} anchor="middle" weight="bold">pump gear</Label>
          <Label x={14} y={24} lines={['X meets X-X, Y meets Y-Y,', 'and Z meets Z-Z']} />
          <Label x={626} y={24} anchor="end" tone="muted">seen from the front</Label>
        </>
      )}
    </Diagram>
  );
}

/** D3: which valves to set at each of the two positions. */
export function ValveAdjust() {
  const { at } = rowView;
  const panel = (y: number, title: string, set: boolean[]) => (
    <g transform={`translate(0 ${y})`}>
      <Label x={20} y={0} weight="bold">{title}</Label>
      <Art id="valve-adjust" y={26} {...ROW} />
      <g transform="translate(0 26)">
        {VALVES.map((v, i) => {
          const [x, top] = at(ROW_X[i], 0, SPRING.top + 9);
          const [, foot] = at(ROW_X[i], 0, 0);
          return (
            <g key={i}>
              {set[i] && <rect x={x - 26} y={top - 28} width={52} height={foot - top + 42} rx={8} className="dg-set" />}
              <circle cx={x} cy={top - 12} r={12} className={set[i] ? 'dg-part dg-blue' : 'dg-part dg-card'} />
              <Label x={x} y={top - 6.4} anchor="middle" weight="bold" tone={set[i] ? 'inverse' : 'muted'}>{v}</Label>
            </g>
          );
        })}
        {[0, 1, 2, 3].map((c) => {
          const [x, y0] = at((ROW_X[c * 2] + ROW_X[c * 2 + 1]) / 2, -35, -10);
          return <Label key={c} x={x} y={y0 + 5} anchor="middle" weight="bold">{`No. ${c + 1}`}</Label>;
        })}
      </g>
    </g>
  );
  // At No. 1 TDC: both of No. 1, the intake of No. 2, the exhaust of No. 3. At No. 4 TDC: the rest.
  const first = [true, true, true, false, true, false, false, false];
  const second = first.map((x) => !x);
  return (
    <Diagram title="Which valves to set with No. 1 at TDC on its compression stroke, and which with No. 4" width={640} height={404}>
      {() => (
        <>
          {panel(24, 'No. 1 at TDC on its compression stroke', first)}
          {panel(206, 'No. 4 at TDC on its compression stroke', second)}
          <rect x={20} y={376} width={20} height={20} rx={4} className="dg-set" />
          <Label x={48} y={391}>set these</Label>
          <Label x={150} y={391} tone="muted">E exhaust, I intake, front on the left</Label>
        </>
      )}
    </Diagram>
  );
}
