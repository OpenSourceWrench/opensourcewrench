import { Arrow, C, Diagram, Label, Leader, Num, P, R, Tag } from './kit';

/** B8: Pump exploded view with gasket order. */
export function OilPumpExploded() {
  const y = 140;
  return (
    <Diagram title="Pump exploded view with gasket order" height={330}>
      {() => (
        <>
          {/* case wall */}
          <R x={30} y={40} width={60} height={200} rx={4} className="dg-part dg-case" />
          <Label x={60} y={262} anchor="middle" tone="muted">case</Label>
          {/* inner gasket */}
          <R x={130} y={y - 60} width={6} height={120} rx={2} className="dg-part dg-gasket" />
          <Num x={133} y={44} n="1" />
          <Label x={133} y={262} anchor="middle" lines={['inner gasket', 'aviation sealant']} size="sm" />
          {/* pump body with gears and tang */}
          <R x={176} y={y - 70} width={110} height={140} rx={8} />
          <C cx={231} cy={y - 26} r={24} className="dg-part dg-alu" />
          <C cx={231} cy={y + 26} r={24} className="dg-part dg-alu" />
          <R x={160} y={y - 6} width={16} height={12} rx={2} className="dg-part dg-blue" />
          <Leader x1={164} y1={y + 6} x2={164} y2={226} />
          <Label x={168} y={224} size="sm">cam drive tang</Label>
          <Num x={231} y={44} n="2" />
          <Label x={231} y={262} anchor="middle" size="sm">pump body</Label>
          {/* outer gasket */}
          <R x={330} y={y - 60} width={6} height={120} rx={2} className="dg-part dg-gasket" />
          <Num x={333} y={44} n="3" />
          <Label x={333} y={262} anchor="middle" lines={['outer gasket', 'aviation sealant']} size="sm" />
          {/* cover */}
          <R x={380} y={y - 70} width={24} height={140} rx={4} />
          <Num x={392} y={44} n="4" />
          <Label x={392} y={262} anchor="middle" size="sm">cover</Label>
          {/* sealing nuts */}
          {[y - 50, y + 50].map((ny) => (
            <P key={ny} d={`M452,${ny - 10} l9,-5 l9,5 v10 l-9,5 l-9,-5 z`} />
          ))}
          <Num x={461} y={44} n="5" />
          <Label x={461} y={262} anchor="middle" size="sm">sealing nuts</Label>
          <Label x={30} y={312} size="sm" tone="muted">Pump body to case gasket seals only.</Label>
        </>
      )}
    </Diagram>
  );
}

/** B10: End play tool (5760) bolted to the case, read with feeler gauges, and the shim stack location. */
export function FlywheelEndPlay() {
  const y = 190;
  return (
    <Diagram title="End play tool setup on the flywheel face and the shim stack location" height={390}>
      {({ arrow }) => (
        <>
          {/* case, with the crank coming out of it */}
          <R x={30} y={30} width={190} height={90} rx={6} className="dg-part dg-case" />
          <Label x={50} y={80} tone="muted">case</Label>
          <R x={30} y={y - 24} width={250} height={48} rx={6} className="dg-part dg-shaft" />
          <R x={250} y={y - 40} width={26} height={80} rx={3} />
          <Label x={60} y={y + 48} tone="muted">crank</Label>
          {/* shims */}
          {[0, 1, 2].map((i) => (
            <R key={i} x={280 + i * 5} y={y - 34} width={4} height={68} rx={1} className="dg-part dg-blue" />
          ))}
          <Leader x1={287} y1={y + 34} x2={287} y2={330} />
          <Label x={232} y={348}>shim stack location</Label>
          {/* flywheel */}
          <R x={298} y={78} width={44} height={224} rx={6} />
          <Leader x1={320} y1={280} x2={366} y2={316} />
          <Label x={372} y={322} weight="bold">flywheel</Label>
          {/* gland nut */}
          <P d={`M342,${y - 18} h22 l8,9 v18 l-8,9 h-22 z`} />
          <Label x={380} y={y + 6} size="sm">gland nut</Label>
          {/* end play tool: long bolt to the case, bar, adjusting bolt to the flywheel face */}
          <R x={190} y={44} width={230} height={12} rx={2} className="dg-part dg-shaft" />
          <R x={404} y={34} width={20} height={102} rx={3} className="dg-part dg-slot" />
          <R x={424} y={40} width={14} height={20} rx={2} />
          <R x={353} y={112} width={84} height={10} rx={2} className="dg-part dg-shaft" />
          <R x={437} y={107} width={12} height={20} rx={2} />
          <Label x={456} y={54} weight="bold">end play tool (5760)</Label>
          <Label x={456} y={122} size="sm">adjusting bolt</Label>
          {/* feeler gauge in the gap */}
          <R x={344} y={92} width={7} height={58} rx={1} className="dg-part dg-blue" />
          <Leader x1={348} y1={146} x2={452} y2={152} />
          <Label x={456} y={156} size="sm">feeler gauges</Label>
          {/* push in, pull out */}
          <Arrow d={`M390,${y + 60} H440`} id={arrow} />
          <Arrow d={`M390,${y + 60} H350`} id={arrow} />
          <Label x={448} y={y + 65} size="sm">end play</Label>
          <Label x={480} y={322} weight="bold">.003 to .005"</Label>
          <Label x={480} y={344} size="sm">Limit .006"</Label>
        </>
      )}
    </Diagram>
  );
}

/** C2: Piston crown with arrow, ring groove stack and gap indexing positions. */
export function PistonRings() {
  const deg = (d: number) => (d * Math.PI) / 180;
  const gap = (cx: number, cy: number, r: number, angleFromTop: number) => {
    const a = deg(angleFromTop - 90);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const ringC = { x: 640, y: 150, r: 74 };
  const g1 = gap(ringC.x, ringC.y, ringC.r, -60);
  const g2 = gap(ringC.x, ringC.y, ringC.r, 60);
  return (
    <Diagram title="Piston crown with arrow, ring groove stack and gap indexing positions" width={780} height={330}>
      {({ arrowBlue }) => (
        <>
          {/* Crown */}
          <C cx={110} cy={150} r={76} />
          <Arrow d="M150,150 H70" id={arrowBlue} className="dg-flow dg-flow-blue" />
          <Label x={110} y={258} anchor="middle" lines={['arrow on the piston crown', 'toward the flywheel']} size="sm" />

          {/* Ring stack, side section */}
          <R x={250} y={50} width={80} height={220} rx={6} />
          {[
            { y: 80, label: 'upper compression ring', note: 'slanted edge on the upper inner side' },
            { y: 122, label: 'lower compression ring', note: 'notch at the lower outer edge' },
          ].map((g) => (
            <g key={g.label}>
              <R x={318} y={g.y - 5} width={26} height={10} rx={2} className="dg-part dg-ring" />
              <Leader x1={344} y1={g.y} x2={364} y2={g.y} />
              <Label x={370} y={g.y + 4} size="sm" weight="bold">
                {g.label}
              </Label>
              <Label x={370} y={g.y + 19} size="sm" tone="muted">
                {g.note}
              </Label>
            </g>
          ))}
          <R x={318} y={160} width={26} height={4} rx={1} className="dg-part dg-ring" />
          <R x={318} y={166} width={22} height={10} rx={1} className="dg-part dg-blue" />
          <R x={318} y={178} width={26} height={4} rx={1} className="dg-part dg-ring" />
          <Leader x1={344} y1={162} x2={364} y2={162} />
          <Label x={370} y={166} size="sm" weight="bold">oil rails</Label>
          <Leader x1={340} y1={171} x2={364} y2={186} />
          <Label x={370} y={190} size="sm" weight="bold">expander</Label>
          <Leader x1={344} y1={180} x2={364} y2={162} />

          {/* Gap indexing, top view */}
          <circle cx={ringC.x} cy={ringC.y} r={ringC.r} className="dg-ringview" />
          <circle cx={ringC.x} cy={ringC.y} r={ringC.r - 14} className="dg-ringview dg-ringview-inner" />
          <Label x={ringC.x} y={42} anchor="middle" size="sm">top of the cylinder</Label>
          <circle cx={ringC.x - 6} cy={ringC.y - ringC.r + 7} r={5} className="dg-mark dg-mark-blue" />
          <circle cx={ringC.x + 6} cy={ringC.y - ringC.r + 7} r={5} className="dg-mark dg-mark-blue" />
          <Label x={ringC.x} y={ringC.y - 30} anchor="middle" size="sm">oil rails</Label>
          <circle cx={g1.x} cy={g1.y} r={6} className="dg-mark" />
          <circle cx={g2.x} cy={g2.y} r={6} className="dg-mark" />
          <Label x={ringC.x} y={ringC.y + 18} anchor="middle" size="sm">compression rings</Label>
          <Label x={ringC.x} y={262} anchor="middle" size="sm" lines={['just above horizontal', 'about 120 degrees apart']} />
        </>
      )}
    </Diagram>
  );
}

/** C3: Cross section showing deck depth, base shim, cylinder, piston and 56cc chamber. */
export function DeckDepth() {
  return (
    <Diagram title="Cross section showing deck depth, base shim, cylinder, piston and 56cc chamber" width={700} height={420}>
      {({ arrow }) => (
        <>
          {/* head, lifted to show the chamber */}
          <P d="M180,30 H460 V80 H400 Q320,10 240,80 H180 z" className="dg-part dg-alu" />
          <Label x={320} y={22} anchor="middle" size="sm" tone="muted">head</Label>
          <Label x={320} y={74} anchor="middle" size="sm" weight="bold">56cc</Label>
          <Leader x1={372} y1={64} x2={500} y2={52} />
          <Label x={506} y={56} size="sm">chamber</Label>
          {/* straightedge */}
          <R x={150} y={122} width={340} height={8} rx={2} className="dg-part dg-blue" />
          <Leader x1={490} y1={126} x2={520} y2={126} />
          <Label x={526} y={130} size="sm">straightedge</Label>
          {/* cylinder walls with fins */}
          {[200, 420].map((x) => (
            <g key={x}>
              <R x={x} y={130} width={20} height={190} rx={2} />
              {Array.from({ length: 8 }, (_, i) => (
                <line key={i} x1={x === 200 ? x - 14 : x + 20} x2={x === 200 ? x : x + 34} y1={146 + i * 20} y2={146 + i * 20} className="dg-fin" />
              ))}
            </g>
          ))}
          <Leader x1={440} y1={230} x2={520} y2={230} />
          <Label x={526} y={234} size="sm">cylinder</Label>
          {/* piston below the top */}
          <R x={222} y={168} width={196} height={120} rx={4} className="dg-part dg-alu" />
          <Label x={320} y={240} anchor="middle" size="sm">piston</Label>
          {/* depth */}
          <Arrow d="M320,132 V164" id={arrow} />
          <Label x={330} y={156} size="sm" weight="bold">depth</Label>
          {/* base shim + case */}
          <R x={186} y={320} width={48} height={7} rx={1} className="dg-part dg-gasket" />
          <R x={406} y={320} width={48} height={7} rx={1} className="dg-part dg-gasket" />
          <Leader x1={454} y1={323} x2={520} y2={323} />
          <Label x={526} y={327} size="sm">base shim</Label>
          <R x={150} y={327} width={340} height={34} rx={2} className="dg-part dg-case" />
          <Label x={320} y={350} anchor="middle" size="sm" tone="muted">case</Label>

          <Label x={30} y={390} size="sm" weight="bold">Gap = depth plus base shim thickness</Label>
          <Label x={30} y={410} size="sm">.045" minimum</Label>
          <Label x={150} y={410} size="sm" tone="muted">.045" is about 8.0:1, .050" about 7.9:1, .060" about 7.7:1</Label>
        </>
      )}
    </Diagram>
  );
}

/** C4: Order: ring compressor, cylinder over piston, shim, wrist pin, clip. */
export function InstallOrder() {
  const steps = ['ring compressor', 'cylinder over piston', 'shim', 'wrist pin', 'clip'];
  const w = 118;
  return (
    <Diagram title="Order: ring compressor, cylinder over piston, shim, wrist pin, clip" width={700} height={190}>
      {({ arrow }) => (
        <>
          {steps.map((s, i) => {
            const x = 20 + i * (w + 18);
            return (
              <g key={s}>
                <R x={x} y={50} width={w} height={64} rx={6} className="dg-part dg-card" />
                <Num x={x + 18} y={50} n={String(i + 1)} />
                <Label x={x + w / 2} y={88} anchor="middle" size="sm" weight="bold">
                  {s}
                </Label>
                {i < steps.length - 1 && <Arrow d={`M${x + w + 2},82 h14`} id={arrow} />}
              </g>
            );
          })}
          <Label x={20} y={150} size="sm">Arrow toward the flywheel on all four.</Label>
          <Label x={300} y={150} size="sm">Clips seated.</Label>
        </>
      )}
    </Diagram>
  );
}

/** C5: Cylinder cool tin and air path, with the "install before pushrod tubes" callout. */
export function DeflectorTin() {
  const cx = 250;
  const cy = 170;
  return (
    <Diagram title="Cylinder with the cool tin in place and the air path through the fins" height={380}>
      {({ arrowBlue }) => (
        <>
          {[96, 86, 76, 66].map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r} className="dg-finring" />
          ))}
          <C cx={cx} cy={cy} r={56} />
          <circle cx={cx} cy={cy} r={44} className="dg-hole" />
          <Label x={cx} y={cy + 5} anchor="middle" size="sm" tone="muted">cylinder</Label>
          {/* cool tin hugging the underside */}
          <path d={`M${cx - 104},${cy + 18} A106,106 0 0 0 ${cx + 104},${cy + 18}`} className="dg-tin" />
          <Leader x1={cx} y1={cy + 106} x2={cx + 60} y2={cy + 150} />
          <Label x={cx + 66} y={cy + 154} weight="bold">cool tin</Label>
          <Leader x1={cx - 86} y1={cy - 40} x2={cx - 150} y2={cy - 110} />
          <Label x={cx - 200} y={cy - 114}>fins</Label>
          {/* air path */}
          {[-40, 0, 40].map((dx) => (
            <path
              key={dx}
              d={`M${cx + dx},14 V${cy - 106} ${dx === 0 ? `Q${cx + 112},${cy - 60} ${cx + 92},${cy + 50}` : dx < 0 ? `Q${cx - 120},${cy - 40} ${cx - 92},${cy + 50}` : `Q${cx + 130},${cy - 80} ${cx + 100},${cy - 10}`}`}
              className="dg-flow dg-flow-blue dg-air"
              markerEnd={`url(#${arrowBlue})`}
            />
          ))}
          <Label x={cx + 52} y={26} size="sm" tone="blue">air path</Label>
          {/* callout */}
          <R x={430} y={110} width={196} height={92} rx={6} className="dg-part dg-callout" />
          <Tag x={446} y={140} kind="stop" text="STOP" />
          <Label x={446} y={168} weight="bold" lines={['install before', 'pushrod tubes']} />
        </>
      )}
    </Diagram>
  );
}

/** C7: Eight-nut pattern, both passes, with numbers. */
export function HeadNutPattern() {
  const passes = [
    { title: 'Pattern 1, to 7 ft-lb', top: ['7', '5', '6', '8'], bottom: ['4', '2', '1', '3'] },
    { title: 'Pattern 2, to 18 ft-lb', top: ['8', '2', '4', '6'], bottom: ['5', '3', '1', '7'] },
  ];
  return (
    <Diagram title="Eight-nut pattern, both passes, with numbers" height={290}>
      {() => (
        <>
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
                <R x={ox} y={72} width={272} height={170} rx={18} className="dg-part dg-alu" />
                {p.top.map((n, i) => (
                  <Num key={`t${i}`} x={ox + 46 + i * 60} y={118} n={n} r={15} tone={pi ? 'blue' : 'ink'} />
                ))}
                {p.bottom.map((n, i) => (
                  <Num key={`b${i}`} x={ox + 46 + i * 60} y={196} n={n} r={15} tone={pi ? 'blue' : 'ink'} />
                ))}
              </g>
            );
          })}
          <Label x={24} y={272} size="sm" tone="muted">If a nut is over-torqued, loosen all of that head and start the sequence over.</Label>
        </>
      )}
    </Diagram>
  );
}

/** C8: Rocker tip contact pattern: centered, inboard, outboard. */
export function RockerWitness() {
  const tips = [
    { label: 'centered', dx: 0, note: 'must be centered' },
    { label: 'inboard', dx: -18, note: 'change the rocker shaft shims' },
    { label: 'outboard', dx: 18, note: 'change the rocker shaft shims' },
  ];
  return (
    <Diagram title="Rocker tip contact pattern: centered, inboard, outboard" height={250}>
      {() => (
        <>
          {tips.map((t, i) => {
            const cx = 110 + i * 210;
            return (
              <g key={t.label}>
                <C cx={cx} cy={110} r={46} className="dg-part dg-alu" />
                <rect x={cx + t.dx - 7} y={78} width={14} height={64} rx={7} className="dg-witness" />
                <Label x={cx} y={46} anchor="middle" weight="bold">
                  {t.label}
                </Label>
                <Label x={cx} y={186} anchor="middle" size="sm" tone={i === 0 ? 'blue' : 'muted'}>
                  {t.note}
                </Label>
              </g>
            );
          })}
          <Label x={20} y={230} size="sm" tone="muted">Paint each valve tip with a Sharpie.</Label>
          <Label x={300} y={230} size="sm" tone="muted">Inspect the witness mark on each tip.</Label>
        </>
      )}
    </Diagram>
  );
}

/** Valve adjustment order 1-4-3-2. */
export function ValveOrder() {
  const cyl: Record<string, { x: number; y: number }> = {
    '3': { x: 200, y: 90 },
    '1': { x: 420, y: 90 },
    '4': { x: 200, y: 220 },
    '2': { x: 420, y: 220 },
  };
  const c = (n: string, dx = 0, dy = 0) => `${cyl[n].x + dx},${cyl[n].y + dy}`;
  return (
    <Diagram title="Valve adjustment order 1-4-3-2" height={400}>
      {({ arrowBlue }) => (
        <>
          <Label x={310} y={30} anchor="middle" size="sm" tone="muted">flywheel end</Label>
          <Label x={310} y={300} anchor="middle" size="sm" tone="muted">pulley end</Label>
          <Label x={110} y={160} anchor="middle" size="sm" tone="muted">left</Label>
          <Label x={510} y={160} anchor="middle" size="sm" tone="muted">right</Label>
          {Object.entries(cyl).map(([n, p]) => (
            <g key={n}>
              <R x={p.x - 50} y={p.y - 36} width={100} height={72} rx={10} />
              <Label x={p.x} y={p.y + 9} anchor="middle" size="lg" weight="bold">
                {n}
              </Label>
            </g>
          ))}
          <path d={`M${c('1', -40, 30)} L${c('4', 40, -30)}`} className="dg-flow dg-flow-blue" markerEnd={`url(#${arrowBlue})`} />
          <path d={`M${c('4', 0, -40)} L${c('3', 0, 40)}`} className="dg-flow dg-flow-blue" markerEnd={`url(#${arrowBlue})`} />
          <path d={`M${c('3', 40, 30)} L${c('2', -40, -30)}`} className="dg-flow dg-flow-blue" markerEnd={`url(#${arrowBlue})`} />
          <Label x={30} y={332} size="sm" weight="bold">Firing order 1-4-3-2</Label>
          <Label x={220} y={332} size="sm">Rotate the crank pulley 180 degrees between cylinders</Label>
          <Label x={30} y={354} size="sm" tone="muted">(right and left as seen from the driver's seat)</Label>
          <Label x={30} y={376} size="sm" weight="bold">.004" intake and exhaust</Label>
          <Label x={215} y={376} size="sm" tone="muted">with a feeler gauge</Label>
          <Label x={520} y={354} size="sm" tone="muted">both valves closed</Label>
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
  const cx = 160;
  const cy = 170;
  const r = 50;
  const slotX = cx + 8; // slot offset toward the pulley
  const sx = -60; // right panel shift
  return (
    <Diagram title="Distributor drive shaft" width={720} height={430}>
      {({ arrow }) => (
        <>
          {/* ---- left: seen from above ---- */}
          <Label x={30} y={34} weight="bold">Seen from above</Label>
          <Label x={30} y={54} size="sm" tone="muted">#1 at firing point</Label>
          <line x1={30} y1={cy} x2={300} y2={cy} className="dg-split" />
          <Label x={30} y={cy - 8} size="sm" tone="muted">crankcase split</Label>
          {/* shaft top with offset slot; the smaller segment is shaded */}
          <C cx={cx} cy={cy} r={r} />
          <path
            d={`M${slotX + 12},${cy - Math.sqrt(r * r - (slotX + 12 - cx) ** 2)} A${r},${r} 0 0 1 ${slotX + 12},${cy + Math.sqrt(r * r - (slotX + 12 - cx) ** 2)} z`}
            className="dg-part dg-hl"
          />
          <R x={slotX} y={cy - r + 4} width={12} height={2 * r - 8} rx={2} className="dg-part dg-slot" />
          <Leader x1={slotX + 6} y1={cy - r + 8} x2={196} y2={102} />
          <Label x={30} y={84} size="sm" lines={['slot at right angles to the crankcase split', '(parallel to the crank pulley)']} />
          <Leader x1={cx + 36} y1={cy + 24} x2={204} y2={282} />
          <Label x={208} y={290} size="sm" weight="bold">smaller segment</Label>
          {/* crank pulley, edge on */}
          <R x={300} y={cy - 50} width={14} height={100} rx={3} />
          <Label x={307} y={cy - 60} anchor="middle" size="sm">crank pulley</Label>
          <Arrow d={`M${cx + r + 6},${cy + 30} H292`} id={arrow} />
          <Label x={cx + r + 6} y={cy + 70} size="sm">toward the crank pulley</Label>
          <Label x={30} y={318} size="sm" tone="muted">flywheel end</Label>
          <Label x={330} y={318} anchor="end" size="sm" tone="muted">pulley end</Label>

          {/* ---- right: the stack in the bore ---- */}
          <line x1={350} y1={20} x2={350} y2={340} className="dg-axis" />
          <g transform={`translate(${sx} 0)`}>
            {/* bore walls with the ledge */}
            <path d="M520,70 V300 H540 V330" className="dg-arm" />
            <path d="M600,70 V300 H580 V330" className="dg-arm" />
            {/* (2) washers on the ledge */}
            <R x={522} y={290} width={76} height={5} rx={1} className="dg-part dg-gasket" />
            <R x={522} y={284} width={76} height={5} rx={1} className="dg-part dg-gasket" />
            <Num x={636} y={288} n="2" r={10} />
            <Label x={652} y={284} size="sm" weight="bold">two washers</Label>
            <Label x={652} y={300} size="sm" tone="muted">ledge</Label>
            {/* (3) drive shaft with its gear at the base */}
            <R x={546} y={150} width={28} height={110} rx={3} />
            <R x={530} y={248} width={60} height={34} rx={3} className="dg-part dg-bronze" />
            {Array.from({ length: 5 }, (_, i) => (
              <line key={i} x1={534 + i * 12} x2={542 + i * 12} y1={250} y2={280} className="dg-hatch" />
            ))}
            <Num x={636} y={210} n="3" r={10} />
            <Label x={652} y={214} size="sm" weight="bold">drive shaft</Label>
            {/* crank's distributor drive gear meshing from the side */}
            <C cx={480} cy={292} r={34} className="dg-part dg-bronze" />
            <Label x={480} y={348} anchor="middle" size="sm" lines={['distributor drive gear', 'on the crank']} />
            {/* (4) small coil spring in the top of the shaft */}
            <path d="M560,150 l-8,-4 l16,-6 l-16,-6 l16,-6 l-8,-4" className="dg-spring" />
            <Num x={636} y={132} n="4" r={10} />
            <Label x={652} y={136} size="sm" weight="bold">small coil spring</Label>
            {/* (5) distributor shaft dropping in */}
            <R x={548} y={40} width={24} height={72} rx={3} className="dg-part dg-alu" />
            <Arrow d="M560,114 V124" id={arrow} />
            <Num x={636} y={60} n="5" r={10} />
            <Label x={652} y={64} size="sm" weight="bold">distributor</Label>
          </g>

          <Label x={30} y={400} size="sm">
            Coat the two washers liberally with grease, slide them down a long screwdriver
          </Label>
          <Label x={30} y={418} size="sm" tone="muted">They cannot go on the drive shaft first</Label>
        </>
      )}
    </Diagram>
  );
}

/** J5: Ignition and carburetor wiring, redrawn from docs/references/ignition-wiring.jpg. */
export function IgnitionWiring() {
  return (
    <Diagram title="Ignition and carburetor wiring" width={720} height={400}>
      {() => (
        <>
          {/* battery */}
          <R x={30} y={170} width={100} height={130} rx={6} className="dg-part dg-case" />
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
          <R x={296} y={178} width={76} height={120} rx={10} className="dg-part dg-blue" />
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
          <R x={550} y={74} width={70} height={84} rx={6} />
          <R x={520} y={100} width={30} height={20} rx={3} className="dg-part dg-bronze" />
          <C cx={640} cy={110} r={20} />
          <Label x={585} y={180} anchor="middle" weight="bold">carburetor</Label>
          <Label x={530} y={138} anchor="end" size="sm">idle cutoff solenoid</Label>
          <Label x={640} y={148} anchor="middle" size="sm">choke</Label>
          {/* coil - to the distributor */}
          <path d="M366,170 H430 V300 H518" className="dg-wire dg-wire-green" />
          <Label x={438} y={236} size="sm">green wire</Label>
          <P d="M530,274 V236 h12 v14 h14 v-22 h14 v22 h14 v-14 h12 v38 z" className="dg-part dg-redcap" />
          <R x={526} y={274} width={74} height={44} rx={4} />
          <R x={552} y={318} width={22} height={34} rx={2} className="dg-part dg-shaft" />
          <R x={514} y={293} width={14} height={14} rx={2} className="dg-part dg-slot" />
          <Label x={612} y={262} size="sm">red cap</Label>
          <Label x={612} y={300} weight="bold">distributor</Label>
        </>
      )}
    </Diagram>
  );
}

/** K1 and K2: from the 1968-69 factory diagram and the JBugs alternator diagram. */
export function ChargingStartingWiring() {
  return (
    <Diagram title="Alternator and starter wiring" width={720} height={500}>
      {() => (
        <>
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
          <R x={272} y={207} width={56} height={16} rx={4} className="dg-part dg-bronze" />
          <R x={272} y={250} width={56} height={16} rx={4} className="dg-part dg-bronze" />
          <Label x={336} y={219} size="sm">splice</Label>
          <Label x={300} y={282} anchor="middle" size="sm">splice</Label>
          {/* switches */}
          <R x={415} y={62} width={90} height={50} rx={6} />
          <Label x={460} y={54} anchor="middle" weight="bold">light switch</Label>
          <Label x={460} y={92} anchor="middle">30</Label>
          <R x={560} y={62} width={100} height={50} rx={6} />
          <Label x={620} y={54} weight="bold">ignition switch</Label>
          <Label x={568} y={92}>30</Label>
          <Label x={632} y={104} anchor="middle">50</Label>
          {/* ignition switch 50 to starter 50 */}
          <path d="M632,112 V342" className="dg-wire dg-wire-red" />
          <path d="M632,112 V230" className="dg-wire dg-wire-stripe" />
          <Label x={622} y={172} anchor="end" size="sm">red and black</Label>
          {/* alternator */}
          <R x={40} y={352} width={130} height={92} rx={22} className="dg-part dg-case" />
          <C cx={75} cy={346} r={8} className="dg-part dg-gauge" />
          <C cx={135} cy={346} r={8} className="dg-part dg-gauge" />
          <Label x={62} y={340} anchor="end" weight="bold">D+</Label>
          <Label x={148} y={340} weight="bold">B+</Label>
          <Label x={105} y={404} anchor="middle" weight="bold">alternator</Label>
          {/* battery */}
          <path d="M416,360 H548" className="dg-wire dg-wire-cable" />
          <R x={290} y={368} width={140} height={76} rx={6} className="dg-part dg-case" />
          <C cx={408} cy={360} r={9} className="dg-part dg-gauge" />
          <Label x={408} y={386} anchor="middle">+</Label>
          <C cx={316} cy={444} r={8} className="dg-part dg-gauge" />
          <Label x={316} y={432} anchor="middle">-</Label>
          <Label x={360} y={412} anchor="middle" weight="bold">battery</Label>
          <path d="M316,452 V470 M298,470 H334 M304,477 H328 M310,484 H322" className="dg-wire" />
          <Label x={342} y={482} size="sm">ground</Label>
          <Label x={484} y={348} anchor="middle" size="sm">black cable</Label>
          {/* starter */}
          <R x={548} y={346} width={110} height={34} rx={6} />
          <R x={536} y={380} width={150} height={64} rx={12} className="dg-part dg-case" />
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
          <Label x={162} y={30} anchor="middle" weight="bold">engine</Label>
          <Label x={162} y={62} anchor="middle" size="sm" tone="muted">flywheel end</Label>
          <Label x={162} y={332} anchor="middle" size="sm" tone="muted">pulley end</Label>
          <Label x={79} y={199} anchor="middle" size="sm" tone="muted">left</Label>
          <Label x={245} y={199} anchor="middle" size="sm" tone="muted">right</Label>
          <R x={132} y={78} width={60} height={234} rx={8} className="dg-part dg-case" />
          {cyl.map((c) => (
            <g key={c.n}>
              <R x={c.x - 53} y={c.y - 42} width={106} height={84} rx={10} />
              <Label x={c.x} y={c.y + 4} anchor="middle" size="lg" weight="bold">{c.n}</Label>
              <Label x={c.x} y={c.y + 27} anchor="middle" size="sm">{c.fires}</Label>
            </g>
          ))}
          <Label x={cap.x} y={30} anchor="middle" weight="bold">distributor cap</Label>
          <C cx={cap.x} cy={cap.y} r={92} className="dg-part dg-redcap" />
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
