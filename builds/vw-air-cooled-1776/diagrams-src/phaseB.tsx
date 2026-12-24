import { Arrow, BEARING_TYPE, C, Diagram, Label, Leader, Num, P, R, SplitLine, Tag } from './kit';

function Spring({ x, y, length, width = 9 }: { x: number; y: number; length: number; width?: number }) {
  const coils = Math.round(length / 9);
  let d = `M${x},${y}`;
  for (let i = 0; i < coils; i++) d += ` l${i % 2 ? -width : width},${length / coils}`;
  return <path d={d} className="dg-spring" />;
}

/** B3 (3) galley plug locations by face (Bob Hoover, late case). */
const GALLEY = [
  { face: 'pulley end', x: 70, y: 536, lines: ['the small plug on the #4 main bearing gallery', 'two 14mm plugs on the main oil gallery', 'the 12mm plug on the oil cooler gallery'] },
  { face: 'top', x: 70, y: 616, lines: ['the 12mm plug beside the oil pressure switch boss'] },
  { face: 'left side', x: 380, y: 536, lines: ['the small plug between the #3 and #4', 'cylinder spigot bores'] },
  { face: 'flywheel end', x: 380, y: 602, lines: ['two small plugs for the lifter galleries', 'the 14mm plug at the end of the main oil gallery', 'the small plug below it', 'to the oil pressure control valve'] },
];

/**
 * B3: Bottom view of the case with the two relief ports, plus each port's stack
 * in assembly order (parts list p.67: piston, spring, sealing washer, plug).
 */
export function CaseBottomRelief() {
  const ports = [
    {
      x: 150,
      side: 'flywheel side',
      spring: ['shorter spring', '111115425A, 15 x 32.3'],
      len: 30,
      labelLeft: false,
    },
    {
      x: 530,
      side: 'oil pump side',
      spring: ['longer spring', '111115421A, 15.3 x 82'],
      len: 76,
      labelLeft: true,
    },
  ];
  return (
    <Diagram title="Bottom view of the case with the two relief ports" width={700} height={700}>
      {({ arrow }) => (
        <>
          <R x={70} y={40} width={560} height={140} rx={28} className="dg-part dg-case" />
          <line x1={70} y1={110} x2={630} y2={110} className="dg-split" />
          <Label x={350} y={30} anchor="middle" tone="muted">bottom view of the case</Label>
          {ports.map((p) => {
            const lx = p.labelLeft ? p.x - 28 : p.x + 28;
            const anchor = p.labelLeft ? 'end' : 'start';
            const springTop = 232;
            const washerY = springTop + p.len + 4;
            return (
              <g key={p.side}>
                <C cx={p.x} cy={145} r={13} className="dg-part dg-hl" />
                <circle cx={p.x} cy={145} r={5} className="dg-hole" />
                <Label x={p.x} y={78} anchor="middle" weight="bold">
                  {p.side}
                </Label>
                <Arrow d={`M${p.x},164 V200`} id={arrow} />
                {/* piston (closed end toward the case, open end down), spring on its rim, sealing washer, plug */}
                <P d={`M${p.x - 12},232 V210 Q${p.x - 12},208 ${p.x - 10},208 H${p.x + 10} Q${p.x + 12},208 ${p.x + 12},210 V232 H${p.x + 7} V214 H${p.x - 7} V232 z`} className="dg-part dg-blue" />
                <Spring x={p.x - 10} y={springTop} length={p.len} width={20} />
                <R x={p.x - 13} y={washerY} width={26} height={4} rx={1} className="dg-part dg-gasket" />
                <R x={p.x - 16} y={washerY + 8} width={32} height={14} rx={2} />
                <Label x={lx} y={218} size="sm" anchor={anchor} lines={['relief pistons', '113115411, 16 x 19']} />
                <Label x={lx} y={springTop + p.len / 2} size="sm" anchor={anchor} lines={p.spring} weight="bold" />
                <Label x={lx} y={washerY + 10} size="sm" anchor={anchor} lines={['M18 x 1.5', 'C 18 x 22 sealing washers']} />
              </g>
            );
          })}
          <Label x={70} y={398} size="sm" lines={['relief pistons', 'the closed end goes in first', 'the spring sits on the rim']} />
          {/* galley plugs: none are on the bottom face, so list them by face */}
          <Label x={70} y={506} weight="bold">galley plug locations</Label>
          <Label x={260} y={506} size="sm" tone="muted">ten on a late case</Label>
          {GALLEY.map((g) => (
            <g key={g.face}>
              <Label x={g.x} y={g.y} size="sm" weight="bold">{g.face}</Label>
              <Label x={g.x} y={g.y + 16} size="sm" lines={g.lines} />
            </g>
          ))}

          {/* standard pump in a case tapped for full-flow */}
          <R x={356} y={380} width={300} height={84} rx={6} className="dg-part dg-card" />
          <Label x={370} y={402} size="sm" weight="bold">With the standard pump</Label>
          <Label x={370} y={424} size="sm" lines={['oil pump outlet port', 'full-flow filter return']} />
          <Label x={548} y={424} size="sm" weight="bold" lines={['must be open', 'is plugged']} />
        </>
      )}
    </Diagram>
  );
}

/** B4: Top view of the left half with bearing positions 1 to 4, dowel pin locations and the thrust surface. */
export function CaseTopLeft() {
  const y = 150;
  const pos = [
    { n: '#1', x: 120 },
    { n: '#2', x: 280 },
    { n: '#3', x: 425 },
    { n: '#4', x: 540 },
  ];
  return (
    <Diagram title="Top view of the left half with bearing positions 1 to 4" height={356}>
      {() => (
        <>
          <R x={60} y={60} width={530} height={180} rx={24} className="dg-part dg-case" />
          <line x1={60} y1={y} x2={590} y2={y} className="dg-axis" />
          <Label x={60} y={46} weight="bold">left half</Label>
          <Label x={590} y={46} anchor="end" tone="muted">studs facing up</Label>
          {pos.map((p) => (
            <g key={p.n}>
              <R x={p.x - 22} y={y - 40} width={44} height={80} rx={8} className="dg-part dg-hl" />
              {BEARING_TYPE[p.n] === 'split' && <SplitLine x={p.x - 22} y={y + 22} w={44} />}
              {/* full-circle bearing holes are offset toward the flywheel (B1, B4) */}
              <circle cx={BEARING_TYPE[p.n] === 'split' ? p.x : p.x - 12} cy={y - 26} r={5} className="dg-dowel" />
              <Label x={p.x} y={y + 8} anchor="middle" weight="bold">
                {p.n}
              </Label>
              <Label x={p.x} y={y + 66} anchor="middle" size="sm" tone="muted">
                {BEARING_TYPE[p.n]}
              </Label>
            </g>
          ))}
          {/* thrust surface at #1 */}
          <line x1={96} y1={y - 44} x2={96} y2={y + 44} className="dg-thrust" />
          <line x1={144} y1={y - 44} x2={144} y2={y + 44} className="dg-thrust" />
          <Leader x1={96} y1={y + 44} x2={96} y2={278} />
          <Label x={70} y={294}>thrust surface</Label>
          <Leader x1={280} y1={y - 26} x2={330} y2={84} />
          <Label x={336} y={88}>dowel pin</Label>
          <Leader x1={528} y1={y - 26} x2={520} y2={96} />
          <Label x={570} y={88} anchor="end" size="sm">offset toward the flywheel</Label>
          <Label x={60} y={318} tone="muted">flywheel end</Label>
          <Label x={590} y={318} anchor="end" tone="muted">pulley end</Label>
        </>
      )}
    </Diagram>
  );
}

/** B5: Cross section showing rod bolt head swing against the case wall. */
export function RodClearance() {
  const cx = 300;
  const cy = 185;
  const r = 104;
  const a = (-130 * Math.PI) / 180;
  const bx = cx + r * Math.cos(a);
  const by = cy + r * Math.sin(a);
  return (
    <Diagram title="Cross section showing rod bolt head swing against the case wall" height={360}>
      {({ arrow }) => (
        <>
          <path d={`M${cx - 127},${cy + 80} A150,150 0 1 1 ${cx + 127},${cy + 80}`} className="dg-wall" />
          <circle cx={cx} cy={cy} r={r} className="dg-path" />
          <C cx={cx} cy={cy} r={20} />
          <P d={`M${cx},${cy} L${bx},${by}`} className="dg-rod" />
          <R x={bx - 10} y={by - 10} width={20} height={20} rx={3} className="dg-part dg-blue" transform={`rotate(-40 ${bx} ${by})`} />
          <Arrow d={`M${cx + 70},${cy - 92} A116,116 0 0 1 ${cx + 112},${cy - 30}`} id={arrow} />
          <Leader x1={bx} y1={by} x2={70} y2={60} />
          <Label x={30} y={52}>rod bolt heads</Label>
          <Leader x1={cx + 106} y1={cy - 106} x2={500} y2={58} />
          <Label x={506} y={54}>case wall</Label>
          <Label x={cx} y={cy + 60} anchor="middle" size="sm" tone="muted">full stroke</Label>
          <Label x={30} y={320}>must clear the case at full stroke</Label>
          <Label x={30} y={344} size="sm">No contact.</Label>
          <Tag x={130} y={344} kind="stop" text="STOP" />
          <Label x={180} y={344} size="sm">if there is contact</Label>
        </>
      )}
    </Diagram>
  );
}

/** B6: Timing mark close-up: one dot on the cam gear centered between two punch marks on the crank gear. */
export function CamTiming() {
  const crank = { x: 220, y: 170, r: 66 };
  const cam = { x: 402, y: 170, r: 116 };
  const meshX = crank.x + crank.r;
  return (
    <Diagram title="Timing mark close-up" height={330}>
      {() => (
        <>
          <circle cx={crank.x} cy={crank.y} r={crank.r + 6} className="dg-teeth" />
          <C cx={crank.x} cy={crank.y} r={crank.r} />
          <circle cx={crank.x} cy={crank.y} r={16} className="dg-hole" />
          <circle cx={cam.x} cy={cam.y} r={cam.r + 6} className="dg-teeth" />
          <C cx={cam.x} cy={cam.y} r={cam.r} className="dg-part dg-alu" />
          <circle cx={cam.x} cy={cam.y} r={22} className="dg-hole" />
          {/* two punch marks on crank gear teeth */}
          <line x1={meshX - 10} y1={crank.y - 13} x2={meshX + 2} y2={crank.y - 13} className="dg-punch" />
          <line x1={meshX - 10} y1={crank.y + 13} x2={meshX + 2} y2={crank.y + 13} className="dg-punch" />
          {/* one dot on cam gear, centered between */}
          <circle cx={meshX + 14} cy={crank.y} r={5} className="dg-mark" />
          <Leader x1={meshX + 14} y1={crank.y} x2={470} y2={44} />
          <Label x={476} y={40}>one dot on the cam gear</Label>
          <Leader x1={meshX - 6} y1={crank.y + 13} x2={150} y2={290} />
          <Label x={30} y={306}>two punch marks on the crank gear</Label>
          <Label x={crank.x} y={crank.y + 100} anchor="middle" weight="bold">crank gear</Label>
          <Label x={cam.x + 40} y={cam.y + 150} anchor="middle" weight="bold">cam gear</Label>
          <Label x={476} y={60} size="sm" tone="muted">centered between</Label>
        </>
      )}
    </Diagram>
  );
}

/** B7: Case nut sequence with positions numbered and the cam studs marked. */
export function CaseNutSequence() {
  const top = ['4', '2', '5'];
  const bottom = ['6', '1', '3'];
  const xs = [200, 320, 440];
  const perimeter: [number, number][] = [
    [96, 70], [96, 230], [160, 54], [480, 54], [544, 70], [544, 230], [160, 246], [480, 246], [320, 50], [320, 250],
  ];
  return (
    <Diagram title="Case nut sequence" height={380}>
      {() => (
        <>
          <R x={80} y={40} width={480} height={220} rx={26} className="dg-part dg-case" />
          {perimeter.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} className="dg-perimeter" />
          ))}
          {top.map((n, i) => (
            <Num key={n} x={xs[i]} y={110} n={n} r={15} />
          ))}
          {bottom.map((n, i) => (
            <Num key={n} x={xs[i]} y={190} n={n} r={15} />
          ))}
          {/* two cam stud nuts, low at the flywheel end */}
          <Num x={500} y={200} n="" tone="outline" r={9} />
          <Num x={516} y={232} n="" tone="outline" r={9} />
          <Label x={80} y={30} size="sm" weight="bold">right half</Label>
          <Label x={560} y={30} anchor="end" size="sm" tone="muted">case top up</Label>
          <Label x={80} y={278} size="sm" tone="muted">pulley end</Label>
          <Label x={560} y={278} anchor="end" size="sm" tone="muted">flywheel end</Label>

          <Num x={40} y={300} n="" tone="outline" r={8} />
          <Label x={56} y={305} size="sm" weight="bold">cam stud nuts</Label>
          <Label x={56} y={322} size="sm">13mm</Label>
          <Label x={56} y={339} size="sm">to 14</Label>
          <Num x={250} y={300} n="" r={8} />
          <Label x={266} y={305} size="sm" weight="bold">main nuts</Label>
          <Label x={266} y={322} size="sm">in stages</Label>
          <circle cx={440} cy={300} r={4} className="dg-perimeter" />
          <Label x={456} y={305} size="sm" weight="bold">perimeter nuts and bolts</Label>
          <Label x={456} y={322} size="sm">to 14</Label>
        </>
      )}
    </Diagram>
  );
}

/** B4: the gear-end cam saddle when only one case half has a notch for the bearing tang. */
export function CamBearingTangs() {
  const half = (x0: number, notch: boolean) => {
    const cx = x0 + 130;
    const top = 150;
    const r = 70;
    return (
      <>
        <P d={`M${x0},${top} H${cx - r} A${r},${r} 0 0 0 ${cx + r},${top} H${x0 + 260} V${top + 120} H${x0} z`} className="dg-part dg-case" />
        <path d={`M${cx - r + 4},${top} A${r - 4},${r - 4} 0 0 0 ${cx + r - 4},${top}`} className="dg-shell" />
        {notch ? (
          <>
            <R x={cx - r - 26} y={top} width={26} height={22} className="dg-hole" />
            <R x={cx - r - 22} y={top} width={24} height={11} rx={2} className="dg-part dg-blue" />
            <Leader x1={cx - r - 14} y1={top + 17} x2={x0 + 20} y2={top + 70} />
            <Label x={x0 + 14} y={top + 88}>notch</Label>
            <Leader x1={cx - r - 10} y1={top + 5} x2={cx - r - 30} y2={top - 34} />
            <Label x={cx - r - 30} y={top - 40} anchor="middle" weight="bold" tone="blue">tang</Label>
          </>
        ) : (
          <>
            <R x={cx - r - 22} y={top} width={24} height={11} rx={2} className="dg-ghost" />
            <Leader x1={cx - r - 10} y1={top + 5} x2={cx - r - 30} y2={top - 34} />
            <Label x={cx - r - 30} y={top - 40} anchor="middle" weight="bold" tone="blue">flush with its back</Label>
          </>
        )}
        <Label x={cx} y={top + 150} anchor="middle" weight="bold" lines={notch ? ['the shell for that half', 'keeps its tang'] : ['file the tang off', 'the other shell']} />
      </>
    );
  };
  return (
    <Diagram title="Gear-end cam saddle when only one half has a notch for the tang" width={640} height={360}>
      {() => (
        <>
          <Label x={320} y={34} anchor="middle" size="lg">gear-end saddle</Label>
          {half(30, true)}
          {half(350, false)}
        </>
      )}
    </Diagram>
  );
}
