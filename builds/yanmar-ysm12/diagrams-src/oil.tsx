import { Arrow, C, Diagram, Label, Leader, Num, P, R, Tag } from './kit';

/** A box with one or more centered lines of text. */
function Box({ cx, y, w, lines, tone }: { cx: number; y: number; w: number; lines: string[]; tone?: 'hl' | 'callout' }) {
  const h = 20 + lines.length * 14;
  const cls = tone === 'hl' ? 'dg-part dg-hl' : tone === 'callout' ? 'dg-part dg-callout' : 'dg-part dg-card';
  return (
    <>
      <R x={cx - w / 2} y={y} width={w} height={h} rx={5} className={cls} />
      <Label x={cx} y={y + 21} anchor="middle" size="sm" lines={lines} />
    </>
  );
}
const boxH = (n: number) => 20 + n * 14;

/** Category E: where the oil goes, after the manual's chart on p.6-2. */
export function OilPath() {
  const mid = 390;
  const A = 85;
  const B = 230;
  const G = 600;
  const bar = 130;
  const pan = 440;
  return (
    <Diagram title="Where the oil goes, from the pan through the pump, filter, and regulator to the bearings and the rocker arms" width={700} height={500}>
      {({ arrowBlue }) => {
        const up = (x: number, y1: number, y2: number) => <Arrow d={`M${x},${y1} V${y2}`} id={arrowBlue} className="dg-flow dg-flow-blue" />;
        const back = (x: number, y1: number) => <Arrow d={`M${x},${y1} V${pan}`} id={arrowBlue} className="dg-path" />;
        return (
          <>
            <R x={20} y={pan} width={660} height={40} rx={4} className="dg-part dg-case" />
            <Label x={350} y={pan + 25} anchor="middle" weight="bold">oil pan</Label>

            {/* the pump column, from the pan up */}
            <Box cx={mid} y={350} w={120} lines={['suction pipe']} />
            <Box cx={mid} y={290} w={120} lines={['oil pump']} tone="hl" />
            <Box cx={mid} y={230} w={120} lines={['oil filter']} tone="hl" />
            <Box cx={mid} y={156} w={120} lines={['pressure', 'regulator valve']} tone="hl" />
            {up(mid, pan, 350 + boxH(1))}
            {up(mid, 350, 290 + boxH(1))}
            {up(mid, 290, 230 + boxH(1))}
            {up(mid, 230, 156 + boxH(2))}
            {up(mid, 156, bar)}

            {/* the regulator's extra oil */}
            <Arrow d={`M${mid + 60},${156 + 24} H470 V${pan}`} id={arrowBlue} className="dg-path" />
            <Label x={478} y={392} size="sm" tone="blue" lines={['extra oil goes', 'back to the pan']} />

            {/* the sender, on the same oil */}
            <Box cx={mid} y={50} w={150} lines={['oil pressure sender']} />
            {up(mid, bar, 50 + boxH(1))}

            {/* the oil after the regulator: one bar out to the three ways it goes */}
            <line x1={(A + B) / 2} y1={bar} x2={G} y2={bar} className="dg-flow dg-flow-blue" />

            {/* external oil pipe: flywheel end bearing and rocker arms */}
            {up((A + B) / 2, bar, 160)}
            <Box cx={(A + B) / 2} y={160} w={150} lines={['external oil pipe']} />
            <Arrow d={`M${(A + B) / 2},${160 + boxH(1)} V206 H${A} V226`} id={arrowBlue} className="dg-flow dg-flow-blue" />
            <Arrow d={`M${(A + B) / 2},206 H${B} V226`} id={arrowBlue} className="dg-flow dg-flow-blue" />

            <Box cx={A} y={226} w={130} lines={['rocker arm shaft']} />
            {up(A, 226 + boxH(1), 280)}
            <Box cx={A} y={280} w={130} lines={['push rods', 'and valves']} />
            {up(A, 280 + boxH(2), 348)}
            <Box cx={A} y={348} w={130} lines={['tappets and cam']} />
            {back(A, 348 + boxH(1))}

            <Box cx={B} y={226} w={130} lines={['flywheel end', 'main bearing']} />
            {up(B, 226 + boxH(2), 290)}
            <Box cx={B} y={290} w={130} lines={['crank pin bearing']} />
            {up(B, 290 + boxH(1), 340)}
            <Box cx={B} y={340} w={130} lines={['splashes the piston,', 'rings, and cylinder']} />
            {back(B, 340 + boxH(2))}

            {/* drillings in the side cover and block: gear end bearing */}
            {up(G, bar, 170)}
            <Label x={G + 8} y={146} size="sm" tone="muted" lines={['drillings in', 'the side cover']} />
            <Box cx={G} y={170} w={150} lines={['gear end', 'main bearing']} />
            {up(G, 170 + boxH(2), 240)}
            <Box cx={G} y={240} w={150} lines={['splashes the P.T.O.', 'shaft bearing, the gears,', 'and the fuel pump']} />
            {back(G, 240 + boxH(3))}

            <Label x={20} y={30} size="sm" tone="muted" lines={['Solid lines are oil under pressure;', 'dashed lines drain back to the oil pan.']} />
          </>
        );
      }}
    </Diagram>
  );
}

/** Category E: what to check when the oil pressure is low, cheapest first, from the manual's tables on p.11-23 and p.13-14. */
export const LOW_PRESSURE_CHECKS = [
  'the oil itself: grade, fuel in it, or too hot',
  'leaks in the oil pipes and fittings',
  'a clogged oil filter',
  'the pressure regulator valve',
  'oil pump clearances',
  'bearing clearances',
  'gas leaking into the crankcase',
] as const;

export function LowOilPressure() {
  const x = 70;
  const w = 330;
  const row = (i: number) => 150 + i * 56;
  return (
    <Diagram title="Low oil pressure: what to check, cheapest first" width={700} height={680}>
      {({ arrow }) => (
        <>
          <Box cx={x + w / 2} y={16} w={w} lines={['the oil pressure lamp is on', 'with the engine running']} tone="callout" />
          <Arrow d={`M${x + w / 2},64 V92`} id={arrow} />
          <Tag x={x + w / 2} y={110} kind="stop" text="STOP" anchor="middle" />
          <Label x={x + w / 2 + 30} y={110} size="sm" weight="bold">stop the engine</Label>
          <Arrow d={`M${x + w / 2},120 V${row(0) - 4}`} id={arrow} />
          <Label x={470} y={40} size="sm" tone="muted" lines={['what to check,', 'cheapest first']} />

          {['oil level on the dipstick', 'measure the pressure with a test gauge', ...LOW_PRESSURE_CHECKS].map((t, i) => (
            <g key={t}>
              <Num x={x - 30} y={row(i) + 17} n={String(i + 1)} />
              <R x={x} y={row(i)} width={w} height={34} rx={5} className="dg-part dg-card" />
              <Label x={x + 12} y={row(i) + 22} size="sm">{t}</Label>
              {i < 8 && <Arrow d={`M${x + w / 2},${row(i) + 34} V${row(i + 1) - 4}`} id={arrow} />}
            </g>
          ))}

          {/* the two early ways out */}
          <Arrow d={`M${x + w},${row(0) + 17} H448`} id={arrow} />
          <Box cx={560} y={row(0) - 8} w={220} lines={["if it's low,", 'add oil and find the leak']} />
          <Arrow d={`M${x + w},${row(1) + 17} H448`} id={arrow} />
          <Box cx={560} y={row(1) - 4} w={220} lines={["if it's normal,", 'check the oil pressure', 'switch and its wiring']} />
          <Label x={x + w / 2 + 10} y={row(2) - 8} size="sm" tone="muted">if it's low</Label>
        </>
      )}
    </Diagram>
  );
}

/** A closed curve r(θ) = r0 + a·cos(nθ), as a path. */
function lobes(cx: number, cy: number, r0: number, a: number, n: number, turn = 0) {
  const pts = Array.from({ length: 120 }, (_x, i) => {
    const t = (i / 120) * 2 * Math.PI;
    const r = r0 + a * Math.cos(n * (t - turn));
    return `${(cx + r * Math.sin(t)).toFixed(1)},${(cy - r * Math.cos(t)).toFixed(1)}`;
  });
  return `M${pts.join(' L')} z`;
}

/** E1: the four oil pump checks, numbered as in the step. */
export function OilPumpChecks() {
  const f = { x: 150, y: 190 };
  const e = 9;
  return (
    <Diagram title="The oil pump's four clearance checks" width={720} height={400}>
      {() => (
        <>
          {/* 1 and 2: face view with the lid off */}
          <C cx={f.x} cy={f.y} r={112} className="dg-part dg-case" />
          <C cx={f.x} cy={f.y} r={101} className="dg-hole" />
          <C cx={f.x} cy={f.y} r={95} className="dg-part dg-alu" />
          <path d={lobes(f.x, f.y, 66, 9, 5, Math.PI / 5)} className="dg-hole" />
          <path d={lobes(f.x, f.y + e, 48, 9, 4)} className="dg-part dg-shaft" />
          <C cx={f.x} cy={f.y + e} r={9} className="dg-hole" />
          <Leader x1={f.x + 98} y1={f.y} x2={f.x + 128} y2={f.y - 70} />
          <Num x={f.x + 134} y={f.y - 82} n="1" r={10} />
          <Leader x1={f.x} y1={f.y - 52} x2={f.x + 60} y2={f.y - 128} />
          <Num x={f.x + 68} y={f.y - 138} n="2" r={10} />
          <Leader x1={f.x - 70} y1={f.y + 80} x2={30} y2={348} />
          <Label x={24} y={362} size="sm" weight="bold">pump body</Label>
          <Leader x1={f.x + 60} y1={f.y + 70} x2={250} y2={340} />
          <Label x={196} y={354} size="sm" weight="bold">outer rotor</Label>
          <Leader x1={f.x + 18} y1={f.y + 30} x2={130} y2={370} />
          <Label x={100} y={386} size="sm" weight="bold">inner rotor</Label>

          {/* 3: rotors' side clearance, under a straightedge */}
          <P d="M300,170 V290 H460 V170 H444 V274 H316 V170 z" className="dg-part dg-case" />
          <R x={318} y={190} width={124} height={82} rx={2} className="dg-part dg-alu" />
          <R x={290} y={162} width={180} height={6} rx={1} className="dg-part dg-blue" />
          <R x={372} y={168} width={18} height={20} className="dg-part dg-gasket" />
          <Num x={420} y={130} n="3" r={10} />
          <Leader x1={470} y1={165} x2={490} y2={130} />
          <Label x={494} y={122} size="sm" weight="bold">straightedge</Label>
          <Leader x1={374} y1={180} x2={340} y2={150} />
          <Label x={290} y={144} size="sm" weight="bold">feeler gauge</Label>
          <Label x={380} y={236} anchor="middle" size="sm">rotors</Label>

          {/* 4: rotor shaft in its hole in the side cover, driven by the camshaft */}
          <R x={560} y={150} width={40} height={150} rx={3} className="dg-part dg-case" />
          <R x={556} y={208} width={110} height={34} rx={3} className="dg-part dg-shaft" />
          <R x={666} y={216} width={10} height={18} rx={1} className="dg-part dg-blue" />
          <P d="M680,196 H712 V254 H680 V234 H690 V216 H680 z" className="dg-part dg-shaft" />
          <Num x={580} y={130} n="4" r={10} />
          <Leader x1={580} y1={300} x2={580} y2={330} />
          <Label x={540} y={346} size="sm" weight="bold" lines={['hole in the', 'side cover']} />
          <Leader x1={630} y1={242} x2={650} y2={300} />
          <Label x={640} y={314} size="sm" weight="bold">rotor shaft</Label>
          <Leader x1={700} y1={196} x2={700} y2={170} />
          <Label x={712} y={150} anchor="end" size="sm" lines={['slot in the end', 'of the camshaft']} />
        </>
      )}
    </Diagram>
  );
}

/** E2: the pressure regulator valve, shut and open, after the manual's figure on p.6-7. */
export function OilRegulator() {
  const panel = (ox: number, open: boolean, ids: { arrowBlue: string }) => {
    const ball = open ? ox + 160 : ox + 176;
    return (
      <g>
        {/* side cover, with the passage from the filter up to the bearings and the valve's bore */}
        <R x={ox} y={60} width={240} height={220} rx={6} className="dg-part dg-case" />
        <R x={ox + 190} y={60} width={26} height={220} className="dg-hole" />
        <R x={ox + 40} y={136} width={152} height={34} className="dg-hole" />
        {/* the hole to the pan, uncovered once the ball moves back */}
        <R x={ox + 120} y={170} width={14} height={110} className="dg-hole" />
        {/* regulator valve: plug, spring, steel ball */}
        <R x={ox + 30} y={130} width={30} height={46} rx={3} className="dg-part dg-alu" />
        <path d={`M${ox + 60},153 ${Array.from({ length: 8 }, (_x, i) => `L${ox + 60 + ((ball - 13 - ox - 60) * (i + 0.5)) / 8},${i % 2 ? 140 : 166}`).join(' ')} L${ball - 13},153`} className="dg-spring" />
        <C cx={ball} cy={153} r={14} className="dg-part dg-shaft" />
        {/* the seat */}
        <path d={`M${ox + 190},136 L${ox + 184},143 M${ox + 190},170 L${ox + 184},163`} className="dg-flow" />
        <Arrow d={`M${ox + 203},300 V64`} id={ids.arrowBlue} className="dg-flow dg-flow-blue" />
        {open && <Arrow d={`M${ox + 188},153 H${ox + 127} V300`} id={ids.arrowBlue} className="dg-path" />}
      </g>
    );
  };
  return (
    <Diagram title="The pressure regulator valve: shut below the set pressure, open above it" width={640} height={380}>
      {(ids) => (
        <>
          {panel(30, false, ids)}
          {panel(350, true, ids)}
          <Label x={150} y={30} anchor="middle" weight="bold">below the set pressure</Label>
          <Label x={470} y={30} anchor="middle" weight="bold">above the set pressure</Label>
          {[30, 350].map((ox) => (
            <g key={ox}>
              <Label x={ox + 203} y={52} anchor="middle" size="sm" tone="blue">to the bearings</Label>
              <Label x={ox + 203} y={318} anchor="middle" size="sm" tone="blue">from the oil filter</Label>
            </g>
          ))}
          <Label x={480} y={338} anchor="middle" size="sm" tone="blue">to the oil pan</Label>
          <Leader x1={60} y1={168} x2={60} y2={196} />
          <Label x={40} y={210} size="sm" weight="bold">regulator valve</Label>
          <Leader x1={110} y1={163} x2={84} y2={228} />
          <Label x={40} y={242} size="sm" weight="bold">spring</Label>
          <Leader x1={202} y1={164} x2={112} y2={260} />
          <Label x={40} y={274} size="sm" weight="bold">steel ball</Label>
          <Label x={30} y={360} size="sm" tone="muted">the ball is held on its seat by the spring</Label>
          <Label x={350} y={360} size="sm" tone="muted">the ball lifts off its seat</Label>
        </>
      )}
    </Diagram>
  );
}
