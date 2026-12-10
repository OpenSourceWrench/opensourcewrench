import { Arrow, C, Diagram, Label, Leader, Num, P, R, Tag } from './kit';

const rad = (deg: number) => (deg * Math.PI) / 180;
/** A point on a circle, with the angle measured clockwise from the top. */
const onCircle = (cx: number, cy: number, r: number, fromTop: number) => ({
  x: cx + r * Math.sin(rad(fromTop)),
  y: cy - r * Math.cos(rad(fromTop)),
});

/** C2: Piston crown with the arrow to the front, the offset pin, and the ring gaps 120 degrees apart. */
export function PistonRings() {
  const crown = { x: 150, y: 170, r: 92 };
  const ring = { x: 450, y: 170, r: 84 };
  const gaps = [
    { at: 30, label: 'top ring' },
    { at: 150, label: 'second ring' },
    { at: 270, label: 'oil ring' },
  ];
  return (
    <Diagram title="Piston crown arrow, pin offset, and ring gap positions" width={680} height={340}>
      {({ arrowBlue }) => (
        <>
          {/* crown, seen from above, front at the top */}
          <Label x={crown.x} y={40} anchor="middle" weight="bold">front</Label>
          <C cx={crown.x} cy={crown.y} r={crown.r} />
          <Arrow d={`M${crown.x},${crown.y + 30} V${crown.y - 50}`} id={arrowBlue} className="dg-flow dg-flow-blue" />
          <line x1={crown.x - crown.r - 14} y1={crown.y + 12} x2={crown.x + crown.r + 14} y2={crown.y + 12} className="dg-axis" />
          <Label x={crown.x + crown.r + 18} y={crown.y + 16} size="sm">piston pin</Label>
          <Label x={crown.x} y={crown.y + crown.r + 26} anchor="middle" weight="bold">intake side</Label>
          <Label x={crown.x} y={crown.y + crown.r + 46} anchor="middle" size="sm" tone="muted">set 1 mm toward the intake side</Label>

          {/* ring gaps, seen from above, pin across */}
          <C cx={ring.x} cy={ring.y} r={ring.r} className="dg-ringview" />
          <C cx={ring.x} cy={ring.y} r={ring.r - 10} className="dg-ringview dg-ringview-inner" />
          <line x1={ring.x - ring.r - 20} y1={ring.y} x2={ring.x + ring.r + 20} y2={ring.y} className="dg-axis" />
          <Label x={ring.x + ring.r + 24} y={ring.y + 4} size="sm">piston pin</Label>
          {gaps.map((g) => {
            const p = onCircle(ring.x, ring.y, ring.r, g.at);
            const l = onCircle(ring.x, ring.y, ring.r + 30, g.at);
            return (
              <g key={g.label}>
                <C cx={p.x} cy={p.y} r={6} className="dg-part dg-mark" />
                <Label x={l.x} y={l.y + 4} anchor={g.at > 180 ? 'end' : 'start'} size="sm" weight="bold">
                  {g.label}
                </Label>
              </g>
            );
          })}
          <Label x={ring.x} y={ring.y + 44} anchor="middle" size="sm">120 degrees apart</Label>
          <Label x={ring.x} y={300} anchor="middle" size="sm" tone="muted" lines={['no gap is at right angles', 'to the piston pin']} />
          <Label x={620} y={40} anchor="end" size="sm" tone="muted">marks facing up</Label>
        </>
      )}
    </Diagram>
  );
}

/** C4: Head nut order, from the manual's Fig. 4-32. Which edge is the front is still to confirm. */
export function HeadNutOrder() {
  const nuts: { n: string; x: number; y: number; tone: 'ink' | 'blue' | 'outline' }[] = [
    { n: '1', x: 262, y: 130, tone: 'ink' },
    { n: '2', x: 378, y: 222, tone: 'ink' },
    { n: '3', x: 262, y: 222, tone: 'ink' },
    { n: '4', x: 378, y: 130, tone: 'ink' },
    { n: '5', x: 122, y: 262, tone: 'blue' },
    { n: '6', x: 518, y: 90, tone: 'blue' },
    { n: '7', x: 518, y: 262, tone: 'blue' },
    { n: '8', x: 122, y: 90, tone: 'blue' },
    { n: '9', x: 320, y: 270, tone: 'outline' },
    { n: '10', x: 320, y: 82, tone: 'outline' },
  ];
  return (
    <Diagram title="Cylinder head nut and bolt order" height={400}>
      {() => (
        <>
          <R x={80} y={56} width={480} height={240} rx={18} className="dg-part dg-alu" />
          {[200, 440].map((x) => (
            <C key={x} cx={x} cy={176} r={78} className="dg-ghost" />
          ))}
          <R x={302} y={150} width={36} height={52} rx={6} className="dg-hole" />
          {nuts.map((n) => (
            <Num key={n.n} x={n.x} y={n.y} n={n.n} tone={n.tone} r={13} />
          ))}
          <Num x={96} y={330} n="1" tone="ink" r={10} />
          <Label x={112} y={335} size="sm">four inner nuts first</Label>
          <Num x={270} y={330} n="5" tone="blue" r={10} />
          <Label x={286} y={335} size="sm">four outer nuts</Label>
          <Num x={410} y={330} n="9" tone="outline" r={10} />
          <Label x={426} y={335} size="sm">two 6 mm bolts</Label>
          <Tag x={86} y={374} kind="confirm" text="CONFIRM" />
          <Label x={160} y={374} size="sm" tone="muted">which edge of the head is the front</Label>
        </>
      )}
    </Diagram>
  );
}

/** D1: Where the top of the slipper should sit, and what the wrong heights mean. */
export function SlipperHeight() {
  const face = 210;
  const panels = [
    { x: 30, top: face - 44, head: 'push bar released', lines: ['8 to 15 mm above the head', 'seated in the lower damper'], ok: true },
    { x: 250, top: face - 92, head: 'more than 18 mm above the head', lines: ['caught behind the lower damper', 'take it out and fit it again'], ok: false },
    { x: 470, top: face + 22, head: 'below the head face', lines: ['dropped in front of the lower damper', 'take it out and fit it again'], ok: false },
  ];
  return (
    <Diagram title="Tensioner slipper height against the top face of the head" width={690} height={350}>
      {() => (
        <>
          {panels.map((p) => (
            <g key={p.x}>
              <Label x={p.x + 95} y={40} anchor="middle" size="sm" weight="bold">
                {p.head}
              </Label>
              <R x={p.x} y={face} width={190} height={70} rx={4} className="dg-part dg-alu" />
              <R x={p.x + 120} y={face} width={22} height={70} className="dg-hole" />
              <R x={p.x + 126} y={p.top} width={10} height={face + 70 - p.top} rx={3} className={p.ok ? 'dg-part dg-blue' : 'dg-part dg-callout'} />
              <line x1={p.x - 4} y1={face} x2={p.x + 194} y2={face} className="dg-dim" />
              <Label x={p.x + 95} y={face + 100} anchor="middle" size="sm" tone="muted" lines={p.lines} />
            </g>
          ))}
          <Leader x1={60} y1={face} x2={60} y2={130} />
          <Label x={34} y={122} size="sm">top face of the head</Label>
        </>
      )}
    </Diagram>
  );
}

/** D3, D7, J3, L4: The rotor's marks against the index mark, seen from the left. */
export function TimingMarks() {
  const rotor = { x: 210, y: 200, r: 124 };
  // The rotor turns counterclockwise, so a mark that comes to the index earlier sits counterclockwise of LT.
  const marks = [
    { label: 'LT', at: 0, tone: 'ink' as const },
    { label: 'LF', at: -16, tone: 'ink' as const },
    { label: 'T', at: 180, tone: 'ink' as const },
    { label: 'F', at: 164, tone: 'ink' as const },
  ];
  const advance = [-36, 144];
  return (
    <Diagram title="Timing marks on the AC generator rotor, seen from the left" width={700} height={380}>
      {({ arrow }) => (
        <>
          <Label x={rotor.x} y={24} anchor="middle" size="sm" tone="muted">seen from the left</Label>
          <C cx={rotor.x} cy={rotor.y} r={rotor.r} className="dg-part dg-alu" />
          <line x1={rotor.x} y1={rotor.y - rotor.r + 18} x2={rotor.x} y2={rotor.y + rotor.r - 18} className="dg-dim" />
          <C cx={rotor.x} cy={rotor.y} r={22} />
          {/* index mark on the stator, fixed, at the top */}
          <P d={`M${rotor.x - 9},${rotor.y - rotor.r - 22} H${rotor.x + 9} L${rotor.x},${rotor.y - rotor.r - 6} z`} className="dg-part dg-mark" />
          <Leader x1={rotor.x + 9} y1={rotor.y - rotor.r - 16} x2={rotor.x + 60} y2={rotor.y - rotor.r - 36} />
          <Label x={rotor.x + 64} y={rotor.y - rotor.r - 32} size="sm" weight="bold">index mark on the stator</Label>
          {marks.map((m) => {
            const a = onCircle(rotor.x, rotor.y, rotor.r, m.at);
            const b = onCircle(rotor.x, rotor.y, rotor.r - 16, m.at);
            const t = onCircle(rotor.x, rotor.y, rotor.r - 32, m.at);
            return (
              <g key={m.label}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="dg-punch" />
                <Label x={t.x} y={t.y + 5} anchor="middle" weight="bold">
                  {m.label}
                </Label>
              </g>
            );
          })}
          {advance.map((at) => {
            const a = onCircle(rotor.x, rotor.y, rotor.r, at);
            const b = onCircle(rotor.x, rotor.y, rotor.r - 10, at);
            return <line key={at} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="dg-needle" />;
          })}
          {(() => {
            const p = onCircle(rotor.x, rotor.y, rotor.r, -36);
            return (
              <>
                <Leader x1={p.x} y1={p.y} x2={34} y2={70} />
                <Label x={30} y={62} size="sm">full advance marks</Label>
              </>
            );
          })()}
          {/* counterclockwise arrow */}
          <Arrow d={`M${rotor.x + 92},${rotor.y + 112} A150,150 0 0,0 ${rotor.x + 148},${rotor.y + 20}`} id={arrow} />
          <Label x={rotor.x + 120} y={rotor.y + 140} size="sm">counterclockwise</Label>
          <Label x={rotor.x} y={rotor.y + 52} anchor="middle" size="sm" tone="muted">180 degrees</Label>

          {/* key */}
          {[
            ['LT', 'left cylinder at top dead center'],
            ['LF', 'left points should just begin to open'],
            ['T', 'right cylinder at top dead center'],
            ['F', 'right points should just begin to open'],
          ].map(([k, v], i) => (
            <g key={k}>
              <Label x={410} y={130 + i * 34} weight="bold">
                {k}
              </Label>
              <Label x={444} y={130 + i * 34} size="sm">
                {v}
              </Label>
            </g>
          ))}
        </>
      )}
    </Diagram>
  );
}

/** D3: Cam sprocket matching lines level with the top face of the head, with LT at the index mark. */
export function CamSprocketMarks() {
  const s = { x: 320, y: 190, r: 92 };
  return (
    <Diagram title="Cam sprocket matching lines level with the top face of the head" height={330}>
      {() => (
        <>
          <R x={60} y={s.y} width={520} height={100} rx={6} className="dg-part dg-alu" />
          <C cx={s.x} cy={s.y} r={s.r + 6} className="dg-teeth" />
          <C cx={s.x} cy={s.y} r={s.r} />
          <C cx={s.x} cy={s.y} r={20} className="dg-part dg-shaft" />
          <line x1={s.x - s.r + 4} y1={s.y} x2={s.x - s.r + 30} y2={s.y} className="dg-punch" />
          <line x1={s.x + s.r - 30} y1={s.y} x2={s.x + s.r - 4} y2={s.y} className="dg-punch" />
          <line x1={40} y1={s.y} x2={600} y2={s.y} className="dg-dim" />

          <Leader x1={s.x - s.r + 16} y1={s.y - 2} x2={270} y2={88} />
          <Leader x1={s.x + s.r - 16} y1={s.y - 2} x2={370} y2={88} />
          <Label x={320} y={60} anchor="middle" weight="bold">matching lines</Label>
          <Label x={320} y={80} anchor="middle" size="sm" tone="muted">level with the top face of the head</Label>
          <Leader x1={s.x + 40} y1={s.y - 70} x2={500} y2={150} />
          <Label x={506} y={154} size="sm">cam sprocket</Label>
          <Label x={70} y={s.y + 30} size="sm">top face of the head</Label>
          <Label x={320} y={316} anchor="middle" size="sm" tone="muted">LT at the index mark</Label>
        </>
      )}
    </Diagram>
  );
}

/** D7: Where the feeler gauge goes. */
export function ValveClearance() {
  return (
    <Diagram title="Valve clearance: feeler gauge between the adjusting screw and the valve stem" height={340}>
      {() => (
        <>
          {/* rocker arm on its shaft, cam below */}
          <C cx={160} cy={120} r={16} className="dg-part dg-shaft" />
          <P d="M150,104 L430,112 Q446,114 446,130 L446,140 L150,136 z" />
          <C cx={270} cy={176} r={34} className="dg-part dg-alu" />
          {/* adjusting screw and lock nut */}
          <R x={418} y={82} width={16} height={130} rx={2} className="dg-part dg-shaft" />
          <P d="M410,86 H442 L446,94 V104 L442,112 H410 L406,104 V94 z" className="dg-part dg-blue" />
          {/* valve stem */}
          <R x={418} y={224} width={16} height={100} rx={2} />
          {/* feeler gauge in the gap */}
          <R x={380} y={213} width={150} height={9} rx={1} className="dg-part dg-hl" />

          <Leader x1={300} y1={112} x2={300} y2={46} />
          <Label x={300} y={40} anchor="middle" weight="bold">rocker arm</Label>
          <Leader x1={446} y1={98} x2={500} y2={70} />
          <Label x={506} y={74} size="sm" weight="bold">lock nut</Label>
          <Leader x1={434} y1={170} x2={500} y2={160} />
          <Label x={506} y={164} size="sm" weight="bold">adjusting screw</Label>
          <Leader x1={528} y1={218} x2={548} y2={218} />
          <Label x={554} y={222} size="sm" weight="bold">feeler gauge</Label>
          <Label x={554} y={240} size="sm" tone="muted">drag slightly</Label>
          <Leader x1={434} y1={290} x2={500} y2={290} />
          <Label x={506} y={294} size="sm" weight="bold">valve stem</Label>
          <Label x={40} y={300} size="sm" tone="muted">with the engine cold</Label>
        </>
      )}
    </Diagram>
  );
}

/** J1-J3: The two sets of points on the base plate, and what each adjustment does. */
export function PointsPlate() {
  const c = { x: 230, y: 180 };
  const set = (x: number, y: number) => (
    <g>
      <R x={x - 34} y={y - 14} width={68} height={28} rx={6} />
      <C cx={x - 22} cy={y} r={5} className="dg-hole" />
      <C cx={x + 26} cy={y} r={4} className="dg-part dg-mark" />
    </g>
  );
  return (
    <Diagram title="Contact breaker base plate with the left and right points" width={700} height={360}>
      {({ arrow }) => (
        <>
          <C cx={c.x} cy={c.y} r={134} className="dg-part dg-alu" />
          {/* point cam and spark advancer behind it */}
          <C cx={c.x} cy={c.y} r={30} className="dg-ghost" />
          <C cx={c.x} cy={c.y} r={16} className="dg-part dg-shaft" />
          {set(c.x - 70, c.y - 50)}
          {set(c.x + 70, c.y - 50)}
          {/* base plate locking screws */}
          {[
            [c.x - 100, c.y + 74],
            [c.x + 100, c.y + 74],
          ].map(([x, y]) => (
            <C key={x} cx={x} cy={y} r={7} className="dg-hole" />
          ))}

          <Leader x1={c.x - 70} y1={c.y - 64} x2={c.x - 70} y2={26} />
          <Label x={c.x - 70} y={20} anchor="middle" size="sm" weight="bold">left points</Label>
          <Leader x1={c.x + 70} y1={c.y - 64} x2={c.x + 70} y2={26} />
          <Label x={c.x + 70} y={20} anchor="middle" size="sm" weight="bold">right points</Label>
          <Leader x1={c.x - 92} y1={c.y - 50} x2={50} y2={92} />
          <Label x={20} y={70} size="sm" lines={['breaker plate', 'locking screws']} />
          <Leader x1={c.x + 16} y1={c.y} x2={c.x + 40} y2={c.y + 14} />
          <Label x={c.x + 44} y={c.y + 18} size="sm">point cam</Label>
          <Leader x1={c.x - 24} y1={c.y + 18} x2={c.x - 30} y2={c.y + 150} />
          <Label x={c.x - 34} y={c.y + 162} anchor="end" size="sm">spark advancer</Label>
          <Leader x1={c.x + 100} y1={c.y + 74} x2={400} y2={320} />
          <Label x={404} y={324} size="sm" weight="bold">base plate locking screws</Label>

          <Arrow d={`M${c.x + 149},${c.y - 40} A154,154 0 0,1 ${c.x + 126},${c.y + 88}`} id={arrow} />
          <Label x={404} y={90} size="sm" lines={['left points are timed by turning', 'the whole base plate']} />
          <Label x={404} y={146} size="sm">clockwise advances the timing</Label>
          <Label x={404} y={166} size="sm">counterclockwise retards it</Label>
          <Label x={404} y={220} size="sm" lines={['right points by their gap', 'a wider gap advances the timing']} />
        </>
      )}
    </Diagram>
  );
}
