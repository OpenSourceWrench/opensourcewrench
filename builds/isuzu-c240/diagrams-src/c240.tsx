import { Arrow, C, Diagram, Label, Num, R } from './kit';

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

function EndLabels({ y, left, right }: { y: number; left: number; right: number }) {
  return (
    <>
      <Label x={left} y={y} anchor="start" size="sm" tone="muted" lines={['front', 'pulley end']} />
      <Label x={right} y={y} anchor="end" size="sm" tone="muted">flywheel end</Label>
    </>
  );
}

/** Category A: the engine from above. */
export function EngineLayout() {
  const x0 = 110;
  const pitch = 120;
  return (
    <Diagram title="The C240 from above: cylinder numbers, valves, and firing order" width={640} height={300}>
      {() => (
        <>
          <R x={70} y={70} width={500} height={150} rx={8} className="dg-part dg-case" />
          <R x={30} y={115} width={40} height={60} rx={4} className="dg-part dg-shaft" />
          <R x={570} y={90} width={24} height={110} rx={4} className="dg-part dg-shaft" />
          {[0, 1, 2, 3].map((i) => {
            const cx = x0 + 30 + i * pitch;
            return (
              <g key={i}>
                <C cx={cx} cy={160} r={40} className="dg-part dg-journal" />
                <Label x={cx} y={165} anchor="middle" weight="bold">{`No. ${i + 1}`}</Label>
                {[0, 1].map((k) => {
                  const v = VALVES[i * 2 + k];
                  const vx = cx - 22 + k * 44;
                  return (
                    <g key={k}>
                      <C cx={vx} cy={98} r={12} className={v === 'E' ? 'dg-part dg-callout' : 'dg-part dg-hl'} />
                      <Label x={vx} y={103} anchor="middle" size="sm" weight="bold">{v}</Label>
                    </g>
                  );
                })}
              </g>
            );
          })}
          <EndLabels y={40} left={30} right={600} />
          <C cx={60} cy={260} r={9} className="dg-part dg-callout" />
          <Label x={76} y={265} size="sm">exhaust</Label>
          <C cx={160} cy={260} r={9} className="dg-part dg-hl" />
          <Label x={176} y={265} size="sm">intake</Label>
          <Label x={300} y={265} size="sm" weight="bold">firing order 1-3-4-2</Label>
          <Label x={470} y={265} size="sm" lines={['turns clockwise,', 'seen from the front']} />
        </>
      )}
    </Diagram>
  );
}

/** B5: the main caps from below, with the TM's bolt order. */
export function MainCaps() {
  const x0 = 90;
  const pitch = 115;
  return (
    <Diagram title="The five main caps from below, which way they face, and the order to tighten their bolts" width={640} height={330}>
      {({ arrow }) => (
        <>
          <R x={60} y={70} width={520} height={170} rx={6} className="dg-part dg-case" />
          <R x={20} y={140} width={40} height={30} rx={3} className="dg-part dg-shaft" />
          {MAIN_CAP_BOLTS.map(([top, bottom], i) => {
            const cx = x0 + i * pitch;
            return (
              <g key={i}>
                <R x={cx - 22} y={80} width={44} height={150} rx={4} className="dg-part dg-cap" />
                <Num x={cx} y={102} n={String(top)} />
                <Num x={cx} y={208} n={String(bottom)} />
                <Arrow d={`M${cx + 8},155 H${cx - 12}`} id={arrow} />
                <Label x={cx} y={262} anchor="middle" size="sm" weight="bold">{`No. ${i + 1}`}</Label>
              </g>
            );
          })}
          <R x={x0 + 2 * pitch - 34} y={120} width={8} height={70} className="dg-part dg-hl" />
          <R x={x0 + 2 * pitch + 26} y={120} width={8} height={70} className="dg-part dg-hl" />
          <EndLabels y={40} left={20} right={610} />
          <Label x={30} y={295} size="sm" lines={['arrows to the front', 'lettered cap at No. 2']} />
          <Label x={230} y={295} size="sm" tone="blue" lines={['thrust bearings', 'at the center main']} />
          <Label x={420} y={295} size="sm" lines={['arch gaskets on', 'No. 1 and No. 5']} />
        </>
      )}
    </Diagram>
  );
}

/** C4: the head bolt order. */
export function HeadBolts() {
  const cols = [110, 215, 320, 425, 530];
  const edgeCols = [162, 267, 372, 477];
  const rows = [95, 150, 205];
  return (
    <Diagram title="The order to tighten the 19 head bolts, from the middle out" width={640} height={320}>
      {() => (
        <>
          <R x={70} y={70} width={500} height={185} rx={8} className="dg-part dg-alu" />
          {HEAD_BOLT_ROWS.map((row, r) =>
            row.map((n, c) => (n === null ? null : <Num key={`${r}-${c}`} x={cols[c]} y={rows[r]} n={String(n)} r={13} />)),
          )}
          {HEAD_BOLT_EDGE.map((n, c) => (
            <Num key={`e${c}`} x={edgeCols[c]} y={240} n={String(n)} r={13} tone="outline" />
          ))}
          <EndLabels y={40} left={30} right={600} />
          <Label x={70} y={290} size="sm" lines={['Tighten in this order, every bolt to the first step,', 'then every bolt to the second step.']} />
        </>
      )}
    </Diagram>
  );
}

function Gear({ cx, cy, r, name, at, marks }: { cx: number; cy: number; r: number; name: string; at: [number, number, 'start' | 'middle' | 'end']; marks: { text: string; angle: number }[] }) {
  return (
    <g>
      <C cx={cx} cy={cy} r={r} className="dg-part dg-card" />
      <circle cx={cx} cy={cy} r={r - 4} className="dg-teeth" />
      <C cx={cx} cy={cy} r={8} className="dg-part dg-shaft" />
      <Label x={at[0]} y={at[1]} anchor={at[2]} size="sm" weight="bold">{name}</Label>
      {marks.map((m) => {
        const a = (m.angle * Math.PI) / 180;
        const x = cx + Math.cos(a) * (r - 8);
        const y = cy + Math.sin(a) * (r - 8);
        return (
          <g key={m.text}>
            <circle cx={x} cy={y} r={4} className="dg-mark" />
            <Label x={cx + Math.cos(a) * (r - 36)} y={cy + Math.sin(a) * (r - 36) + 5} anchor="middle" size="sm" tone="blue" weight="bold">
              {m.text}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

/** Category D: which gear meets which, and the marks that line up. */
export function TimingMarks() {
  return (
    <Diagram title="The timing gears seen from the front, and the marks that must meet" width={640} height={450}>
      {() => (
        <>
          {/* Each pair touches where it meshes, and its marks face each other there. */}
          <Gear cx={170} cy={330} r={70} name="crank gear" at={[170, 422, 'middle']} marks={[{ text: 'X-X', angle: -60 }]} />
          <Gear cx={240} cy={209} r={70} name="idler gear" at={[162, 214, 'end']} marks={[{ text: 'X', angle: 120 }, { text: 'Y', angle: -20 }]} />
          <Gear cx={390} cy={154} r={90} name="camshaft gear" at={[390, 54, 'middle']} marks={[{ text: 'Y-Y', angle: 160 }, { text: 'Z-Z', angle: 45 }]} />
          <Gear cx={497} cy={260} r={60} name="pump gear" at={[497, 340, 'middle']} marks={[{ text: 'Z', angle: -135 }]} />
          <Label x={30} y={40} size="sm" lines={['X meets X-X, Y meets Y-Y,', 'and Z meets Z-Z']} />
          <Label x={600} y={60} anchor="end" size="sm" tone="muted">seen from the front</Label>
        </>
      )}
    </Diagram>
  );
}

/** D3: which valves to set at each of the two positions. */
export function ValveAdjust() {
  const panel = (y: number, title: string, set: boolean[]) => (
    <g>
      <Label x={30} y={y} weight="bold">{title}</Label>
      {VALVES.map((v, i) => {
        const cyl = Math.floor(i / 2);
        const x = 80 + cyl * 140 + (i % 2) * 50;
        return (
          <g key={i}>
            <R x={x - 20} y={y + 15} width={40} height={40} rx={6} className={set[i] ? 'dg-part dg-hl' : 'dg-part dg-card'} />
            <Label x={x} y={y + 41} anchor="middle" weight="bold" tone={set[i] ? 'blue' : 'muted'}>{v}</Label>
          </g>
        );
      })}
      {[0, 1, 2, 3].map((c) => (
        <Label key={c} x={105 + c * 140} y={y + 75} anchor="middle" size="sm">{`No. ${c + 1}`}</Label>
      ))}
    </g>
  );
  // At No. 1 TDC: both of No. 1, the intake of No. 2, the exhaust of No. 3. At No. 4 TDC: the rest.
  const first = [true, true, true, false, true, false, false, false];
  const second = first.map((x) => !x);
  return (
    <Diagram title="Which valves to set with No. 1 at TDC on its compression stroke, and which with No. 4" width={640} height={330}>
      {() => (
        <>
          {panel(40, 'No. 1 at TDC on its compression stroke', first)}
          {panel(170, 'No. 4 at TDC on its compression stroke', second)}
          <R x={30} y={290} width={20} height={20} rx={4} className="dg-part dg-hl" />
          <Label x={58} y={305} size="sm">set these</Label>
          <Label x={160} y={305} size="sm" tone="muted">E exhaust, I intake, front on the left</Label>
        </>
      )}
    </Diagram>
  );
}

