import { fill, MetalDefs } from '../../../scripts/diagram-art';
import {
  CAM_END, CAM_MARKS, CAM_R, camView, crownView, onRotor, PISTON, plateView, POINTS, RING_R, ringView, ROTOR, ROTOR_R, SETS, SLIPPER_X, SlipperInHead, SLIPPERS, slipperView, VALVE, valveView, vp,
} from './art-top';
import { Art, C, Diagram, Label, Leader, Num, P, Tag } from './kit';

type P2 = [number, number];
const rad = (deg: number) => (deg * Math.PI) / 180;
const d = (ps: P2[]) => `M${ps.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L')}`;

/** C2: Piston crown with the arrow to the front, the offset pin, and the ring gaps 120 degrees apart. */
export function PistonRings() {
  const up = -8; // the art moves up a little to make room below it
  const crown = (x: number, y: number): P2 => crownView.at(x, y, 0);
  const onRing = (r: number, fromTop: number): P2 => ringView.at(r * Math.sin(rad(fromTop)), r * Math.cos(rad(fromTop)), 4);
  const gaps = [
    { at: 30, label: 'top ring', dx: 8, dy: -2 },
    { at: 150, label: 'second ring', dx: 8, dy: 12 },
    { at: 270, label: 'oil ring', dx: -8, dy: -8 },
  ];
  const PIN = -14; // the pin's middle, toward the intake side
  const [pinL, pinR] = [crown(-114, PIN), crown(114, PIN)];
  const [axisL, axisR] = [ringView.at(-116, 0, 4), ringView.at(116, 0, 4)];
  return (
    <Diagram title="Piston crown arrow, pin offset, and ring gap positions" width={PISTON.width} height={345}>
      {({ arrowBlue }) => (
        <>
          <g transform={`translate(0 ${up})`}>
            <Art id="piston-rings" {...PISTON} />
            {/* crown, seen from above, front at the top: the hidden pin, dashed, and the arrow */}
            {[-11, 11].map((o) => <path key={o} d={d([crown(-92, PIN + o), crown(92, PIN + o)])} className="dg-ghost" />)}
            <path d={d([pinL, pinR])} className="dg-axis" />
            <path d={d([crown(-7, 0), crown(7, 0)])} stroke="#23292d" strokeWidth={1.4} />
            <path d={d([crown(0, -7), crown(0, 7)])} stroke="#23292d" strokeWidth={1.4} />
            <path d={d([crown(0, 14), crown(0, 74)])} fill="none" stroke="#1d5fa6" strokeWidth={2.6} markerEnd={`url(#${arrowBlue})`} />

            {/* each ring's gap */}
            <path d={d([axisL, axisR])} className="dg-axis" />
            {gaps.map((g) => {
              const patch = [onRing(RING_R + 1.5, g.at - 3), onRing(RING_R + 1.5, g.at + 3), onRing(RING_R - 12.5, g.at + 3.4), onRing(RING_R - 12.5, g.at - 3.4)];
              const t = onRing(RING_R + 14, g.at);
              return (
                <g key={g.label}>
                  <path d={`${d(patch)} z`} fill="#c3311f" stroke="#7f2114" strokeWidth={1.2} />
                  <Label x={t[0] + g.dx} y={t[1] + g.dy} anchor={g.at > 180 ? 'end' : 'start'} size="sm" weight="bold">{g.label}</Label>
                </g>
              );
            })}
          </g>
          <Label x={150} y={34} anchor="middle" weight="bold">front</Label>
          <Label x={pinR[0] + 4} y={pinR[1] + up + 4} size="sm">piston pin</Label>
          <Label x={150} y={300} anchor="middle" weight="bold">intake side</Label>
          <Label x={150} y={320} anchor="middle" size="sm" tone="muted">set 1 mm toward the intake side</Label>

          <Label x={axisR[0] + 4} y={axisR[1] + up + 4} size="sm">piston pin</Label>
          <Label x={462} y={112} anchor="middle" size="sm" tone="muted">marks facing up</Label>
          <Label x={462} y={180} anchor="middle" size="sm">120 degrees apart</Label>
          <Label x={462} y={272} anchor="middle" size="sm" tone="muted" lines={['no gap is at right angles', 'to the piston pin']} />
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
  const ink = { stroke: '#1d2327', strokeWidth: 1.4 };
  const hex = (x: number, y: number, r: number) => `${d(Array.from({ length: 6 }, (_x, i): P2 => [x + r * Math.cos(rad(60 * i)), y + r * Math.sin(rad(60 * i))]))} z`;
  return (
    <Diagram title="Cylinder head nut and bolt order" height={400}>
      {() => (
        <>
          <MetalDefs />
          <rect x={80} y={64} width={480} height={240} rx={18} fill={fill('aluminum', 'side')} {...ink} />
          <rect x={80} y={56} width={480} height={240} rx={18} fill={fill('aluminum', 'flat')} {...ink} />
          {[200, 440].map((x) => (
            <C key={x} cx={x} cy={176} r={78} className="dg-ghost" />
          ))}
          <rect x={302} y={150} width={36} height={52} rx={6} fill={fill('iron', 'side')} {...ink} />
          {/* a washer and nut under each of the eight, and a bolt head under the two 6 mm bolts */}
          {nuts.map((n) => (
            <g key={n.n}>
              {n.tone !== 'outline' && <circle cx={n.x} cy={n.y + 1.5} r={22} fill={fill('steel', 'side')} {...ink} />}
              <path d={hex(n.x, n.y, n.tone === 'outline' ? 17.5 : 19.5)} fill={fill('steel', 'flat')} {...ink} />
              <Num x={n.x} y={n.y} n={n.n} tone={n.tone} r={13} />
            </g>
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
  const text = [
    { head: 'push bar released', lines: ['8 to 15 mm above the head', 'seated in the lower damper'] },
    { head: 'more than 18 mm above the head', lines: ['caught behind the lower damper', 'take it out and fit it again'] },
    { head: 'below the head face', lines: ['dropped in front of the lower damper', 'take it out and fit it again'] },
  ];
  return (
    <Diagram title="Tensioner slipper height against the top face of the head" width={720} height={360}>
      {({ arrow }) => (
        <>
          <MetalDefs />
          {SLIPPERS.map((s, i) => {
            const { at } = slipperView(s.x);
            // The height is measured at the slipper, from the level of the head's top face to the slipper's top.
            const [x, face] = at(SLIPPER_X + 30, 3.5, 0);
            const tip = at(SLIPPER_X + 30, 3.5, s.top)[1];
            return (
              <g key={s.x}>
                <Label x={s.x} y={36} anchor="middle" size="sm" weight="bold">{text[i].head}</Label>
                <SlipperInHead {...s} />
                <line x1={at(-104, 0, 0)[0]} y1={face} x2={at(104, 0, 0)[0]} y2={face} className="dg-dim" />
                <line x1={at(SLIPPER_X + 8, 0)[0]} y1={tip} x2={x + 6} y2={tip} className="dg-dim" />
                <path d={`M${x},${face} V${tip}`} className="dg-flow" markerStart={`url(#${arrow})`} markerEnd={`url(#${arrow})`} />
                <Label x={s.x} y={308} anchor="middle" size="sm" tone="muted" lines={text[i].lines} />
              </g>
            );
          })}
          <Leader x1={58} y1={slipperView(0).at(0, 26, 0)[1]} x2={58} y2={134} />
          <Label x={22} y={126} size="sm">top face of the head</Label>
        </>
      )}
    </Diagram>
  );
}

/** D3, D7, J3, L4: The rotor's marks against the index mark, seen from the left. */
export function TimingMarks() {
  // The rotor turns counterclockwise, so a mark that comes to the index earlier sits counterclockwise of LT.
  const marks = [
    { label: 'LT', at: 0 },
    { label: 'LF', at: -16 },
    { label: 'T', at: 180 },
    { label: 'F', at: 164 },
  ];
  const advance = [-36, 144];
  const R = ROTOR_R;
  const [[ax, ay], [bx, by]] = [onRotor(R - 6, 0), onRotor(R - 6, 180)];
  const [cx, cy] = onRotor(0, 0);
  const p = onRotor(R - 6, -36);
  const tip = onRotor(R + 2, 0);
  const turn = Array.from({ length: 21 }, (_x, i) => onRotor(R + 28, 128 - i * 2.6));
  return (
    <Diagram title="Timing marks on the AC generator rotor, seen from the left" width={720} height={390}>
      {({ arrow }) => (
        <>
          <Art id="timing-marks" {...ROTOR} />
          <Label x={ax} y={20} anchor="middle" size="sm" tone="muted">seen from the left</Label>
          <line x1={ax} y1={ay + 44} x2={cx} y2={cy - 32} className="dg-dim" />
          <line x1={cx} y1={cy + 32} x2={cx} y2={cy + 39} className="dg-dim" />
          <line x1={cx} y1={cy + 56} x2={bx} y2={by - 44} className="dg-dim" />
          {/* index mark on the stator, fixed, at the top */}
          <P d={`M${tip[0] - 10},${tip[1] - 20} h20 L${tip[0]},${tip[1]} z`} className="dg-part dg-mark" />
          <Leader x1={tip[0] + 7} y1={tip[1] - 14} x2={ax + 62} y2={36} />
          <Label x={ax + 66} y={40} size="sm" weight="bold">index mark on the stator</Label>
          {marks.map((m) => {
            const [a, b, t] = [onRotor(R - 5, m.at), onRotor(R - 23, m.at), onRotor(R - 37, m.at)];
            return (
              <g key={m.label}>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="dg-punch" />
                <Label x={t[0]} y={t[1] + 5} anchor="middle" weight="bold">{m.label}</Label>
              </g>
            );
          })}
          {advance.map((at) => {
            const [a, b] = [onRotor(R - 5, at), onRotor(R - 18, at)];
            return <line key={at} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="dg-needle" />;
          })}
          <Leader x1={p[0]} y1={p[1]} x2={62} y2={58} />
          <Label x={14} y={50} size="sm">full advance marks</Label>
          {/* counterclockwise arrow */}
          <path d={d(turn)} fill="none" stroke="#23292d" strokeWidth={2.4} markerEnd={`url(#${arrow})`} />
          <Label x={turn[0][0] - 20} y={turn[0][1] + 22} size="sm">counterclockwise</Label>
          <Label x={cx} y={cy + 50} anchor="middle" size="sm" tone="muted">180 degrees</Label>

          {/* key */}
          {[
            ['LT', 'left cylinder at top dead center'],
            ['LF', 'left points should just begin to open'],
            ['T', 'right cylinder at top dead center'],
            ['F', 'right points should just begin to open'],
          ].map(([k, v], i) => (
            <g key={k}>
              <Label x={420} y={140 + i * 34} weight="bold">{k}</Label>
              <Label x={454} y={140 + i * 34} size="sm">{v}</Label>
            </g>
          ))}
        </>
      )}
    </Diagram>
  );
}

/** D3: Cam sprocket matching lines level with the top face of the head, with LT at the index mark. */
export function CamSprocketMarks() {
  const top = 50;
  // The level of the head's top face, at its front edge.
  const [mx, y] = camView.at(0, 10, 0);
  const level = y + top;
  const lines = [-1, 1].map((s) => [mx + s * (CAM_R - 14), mx + s * (CAM_R - 42)]);
  const [tx, ty] = camView.at(CAM_R * 0.62, -6, CAM_R * 0.62);
  return (
    <Diagram title="Cam sprocket matching lines level with the top face of the head" height={370}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}><Art id="cam-sprocket-marks" {...CAM_MARKS} /></g>
          <line x1={24} y1={level} x2={616} y2={level} className="dg-dim" />
          {lines.map(([a, b]) => <line key={a} x1={a} y1={level} x2={b} y2={level} className="dg-punch" />)}

          <Leader x1={lines[0][0] + 14} y1={level - 3} x2={284} y2={62} />
          <Leader x1={lines[1][0] - 14} y1={level - 3} x2={356} y2={62} />
          <Label x={320} y={34} anchor="middle" weight="bold">matching lines</Label>
          <Label x={320} y={54} anchor="middle" size="sm" tone="muted">level with the top face of the head</Label>
          <Leader x1={tx} y1={ty + top} x2={496} y2={118} />
          <Label x={502} y={122} size="sm">cam sprocket</Label>
          <Leader x1={104} y1={level - 5} x2={104} y2={168} />
          <Label x={56} y={160} size="sm">top face of the head</Label>
          <Label x={320} y={346} anchor="middle" size="sm" tone="muted">LT at the index mark</Label>
        </>
      )}
    </Diagram>
  );
}

/** D7: Where the feeler gauge goes. */
export function ValveClearance() {
  const { at, Box, Round } = valveView;
  const L = ({ from, to, y, muted, children }: { from: P2; to: number; y: number; muted?: string; children: string }) => {
    const [px, py] = at(...vp(from[0], from[1], 0));
    return (
      <>
        <Leader x1={px} y1={py} x2={to} y2={y} />
        <Label x={to + 6} y={y + 4} size="sm" weight="bold">{children}</Label>
        {muted && <Label x={to + 6} y={y + 22} size="sm" tone="muted">{muted}</Label>}
      </>
    );
  };
  const arm = at(...vp(356, 112, -18));
  const cam = at(...vp(CAM_END.x - 24, CAM_END.y + 66, -20));
  return (
    <Diagram title="Valve clearance: feeler gauge between the adjusting screw and the valve stem" height={350}>
      {() => (
        <>
          <MetalDefs />
          <Art id="valve-clearance" {...VALVE} />
          {/* the flat end of the valve stem, then the feeler gauge in the gap */}
          <Round axis="z" center={vp(426, 224)} from={-4} to={0} r={9} />
          <Box center={vp(452, 218)} size={[150, 20, 4]} metal="blue" />

          <Leader x1={arm[0]} y1={arm[1]} x2={arm[0]} y2={48} />
          <Label x={arm[0]} y={40} anchor="middle" weight="bold">rocker arm</Label>
          <Leader x1={cam[0]} y1={cam[1]} x2={78} y2={228} />
          <Label x={72} y={232} anchor="end" size="sm">cam</Label>
          <L from={[442, 92]} to={500} y={76}>lock nut</L>
          <L from={[432, 180]} to={500} y={170}>adjusting screw</L>
          <L from={[522, 218]} to={534} y={246} muted="drag slightly">feeler gauge</L>
          <L from={[432, 290]} to={500} y={310}>valve stem</L>
          <Label x={40} y={318} size="sm" tone="muted">with the engine cold</Label>
        </>
      )}
    </Diagram>
  );
}

/** J1-J3: The two sets of points on the base plate, and what each adjustment does. */
export function PointsPlate() {
  const { at } = plateView;
  const [cx, cy] = at(0, -20, 0);
  const Screw = ({ p: [x, y], r }: { p: P2; r: number }) => (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill('steel', 'flat')} stroke="#1d2327" strokeWidth={1.4} />
      <line x1={x - r * 0.6} y1={y + r * 0.35} x2={x + r * 0.6} y2={y - r * 0.35} stroke="#1d2327" strokeWidth={2} />
    </g>
  );
  const sets = SETS.map(([x, z]) => ({ screw: at(x - 22, -9, z), contact: at(x + 26, -9, z), top: at(x, -9, z + 14) }));
  const base = [at(-100, 0, -74), at(100, 0, -74)];
  const adv = at(0, 14, 0);
  const turn = Array.from({ length: 21 }, (_x, i): P2 => { const a = rad(70 + i * 2.6); return at(156 * Math.sin(a), 0, 156 * Math.cos(a)); });
  return (
    <Diagram title="Contact breaker base plate with the left and right points" width={720} height={390}>
      {({ arrow }) => (
        <>
          <MetalDefs />
          <Art id="points-plate" {...POINTS} />
          {/* the spark advancer, behind the plate */}
          <circle cx={adv[0]} cy={adv[1]} r={34} className="dg-ghost" />
          {sets.map((s) => (
            <g key={s.top[0]}>
              <Screw p={s.screw} r={7} />
              <circle cx={s.contact[0]} cy={s.contact[1]} r={5} className="dg-part dg-mark" />
            </g>
          ))}
          {/* base plate locking screws */}
          {base.map((p) => <Screw key={p[0]} p={p} r={9} />)}

          {sets.map((s, i) => (
            <g key={s.top[0]}>
              <Leader x1={s.top[0]} y1={s.top[1]} x2={s.top[0]} y2={28} />
              <Label x={s.top[0]} y={20} anchor="middle" size="sm" weight="bold">{i ? 'right points' : 'left points'}</Label>
            </g>
          ))}
          <Leader x1={sets[0].screw[0] - 6} y1={sets[0].screw[1] - 3} x2={52} y2={70} />
          <Label x={10} y={48} size="sm" lines={['breaker plate', 'locking screws']} />
          <Leader x1={cx + 12} y1={cy + 6} x2={cx + 44} y2={cy + 30} />
          <Label x={cx + 48} y={cy + 34} size="sm">point cam</Label>
          <Leader x1={adv[0] - 20} y1={adv[1] + 27} x2={adv[0] - 44} y2={346} />
          <Label x={adv[0] - 44} y={360} anchor="middle" size="sm">spark advancer</Label>
          <Leader x1={base[1][0] + 8} y1={base[1][1] + 4} x2={410} y2={330} />
          <Label x={416} y={334} size="sm" weight="bold">base plate locking screws</Label>

          <path d={d(turn)} fill="none" stroke="#23292d" strokeWidth={2.4} markerEnd={`url(#${arrow})`} />
          <Label x={416} y={90} size="sm" lines={['left points are timed by turning', 'the whole base plate']} />
          <Label x={416} y={146} size="sm">clockwise advances the timing</Label>
          <Label x={416} y={166} size="sm">counterclockwise retards it</Label>
          <Label x={416} y={220} size="sm" lines={['right points by their gap', 'a wider gap advances the timing']} />
        </>
      )}
    </Diagram>
  );
}
