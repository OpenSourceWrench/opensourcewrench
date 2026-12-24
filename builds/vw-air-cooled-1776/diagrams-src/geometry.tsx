import { Arrow, C, Diagram, Label, Leader, P, R } from './kit';

/** C8: rocker geometry at half of total valve lift, and the stand shims that raise the rocker shaft. */
export function RockerGeometry() {
  const pivot = { x: 320, y: 190 };
  const tipY = 246;
  return (
    <Diagram title="Rocker geometry: the end of the adjuster screw parallel with the valve tip at half of total valve lift" width={720} height={400}>
      {({ arrow }) => (
        <>
          {/* head */}
          <R x={40} y={300} width={560} height={40} rx={4} className="dg-part dg-case" />
          <Label x={50} y={326} tone="muted">head</Label>
          {/* rocker stand on its shims */}
          {[0, 1].map((i) => (
            <R key={i} x={292} y={288 + i * 6} width={56} height={5} rx={1} className="dg-part dg-blue" />
          ))}
          <R x={298} y={200} width={44} height={88} rx={4} />
          <Leader x1={348} y1={292} x2={392} y2={360} />
          <Label x={398} y={366} weight="bold" tone="blue">rocker stand shims</Label>
          <Arrow d="M276,280 V214" id={arrow} />
          <Label x={270} y={240} anchor="end" size="sm" lines={['raise the', 'rockers']} />
          {/* rocker arm on the shaft */}
          <P d={`M170,182 H470 V204 H170 z`} />
          <C cx={pivot.x} cy={pivot.y + 3} r={13} className="dg-part dg-shaft" />
          <Leader x1={pivot.x + 6} y1={pivot.y - 8} x2={pivot.x + 40} y2={130} />
          <Label x={pivot.x + 46} y={128}>rocker shaft</Label>
          {/* pushrod under the left end */}
          <line x1={186} y1={206} x2={150} y2={300} className="dg-rod" />
          <Label x={96} y={262} anchor="end" size="sm">pushrod</Label>
          <Leader x1={166} y1={252} x2={100} y2={258} />
          {/* adjuster screw and valve on the right end */}
          <R x={452} y={204} width={16} height={tipY - 204} rx={2} className="dg-part dg-alu" />
          <R x={450} y={tipY + 2} width={20} height={52} rx={2} />
          <Leader x1={468} y1={214} x2={500} y2={170} />
          <Label x={506} y={168}>adjuster screw</Label>
          <Leader x1={470} y1={tipY + 30} x2={500} y2={tipY + 40} />
          <Label x={506} y={tipY + 44}>valve tip</Label>
          {/* the two planes, parallel */}
          <line x1={430} y1={tipY} x2={496} y2={tipY} className="dg-split" />
          <line x1={430} y1={tipY + 2} x2={496} y2={tipY + 2} className="dg-split" />
          <Label x={506} y={tipY - 2} weight="bold" tone="blue">parallel with the valve tip</Label>
          <Label x={506} y={tipY + 14} size="sm">at half of total valve lift</Label>
        </>
      )}
    </Diagram>
  );
}

/** C9: the four positions of the crank's woodruff key, facing the pulley end (cylinder 4 left, cylinder 2 right). */
export function CrankKeyTdc() {
  const r = 34;
  const panel = (cx: number, y: number, [dx, dy]: [number, number], clock: string, what: string[], notes: string[] = []) => {
    const kx = cx + dx * r;
    const ky = y + dy * r;
    return (
      <>
        <Label x={cx} y={y - 80 - (what.length - 1) * 22} anchor="middle" size="lg" weight="bold" lines={what} />
        <R x={cx - 72} y={y - 62} width={144} height={124} rx={14} className="dg-part dg-case" />
        <line x1={cx} y1={y - 62} x2={cx} y2={y + 62} className="dg-split" />
        <R x={cx - 122} y={y - 34} width={50} height={68} rx={4} />
        <R x={cx + 72} y={y - 34} width={50} height={68} rx={4} />
        <Label x={cx - 97} y={y + 7} anchor="middle" size="lg">4</Label>
        <Label x={cx + 97} y={y + 7} anchor="middle" size="lg">2</Label>
        <C cx={cx} cy={y} r={r} className="dg-part dg-shaft" />
        <R x={kx - (dx ? 11 : 6)} y={ky - (dx ? 6 : 11)} width={dx ? 22 : 12} height={dx ? 12 : 22} rx={2} className="dg-part dg-blue" />
        <Label x={cx} y={y + 84} anchor="middle" weight="bold" tone="blue">{clock}</Label>
        {notes.length > 0 && <Label x={cx} y={y + 106} anchor="middle" size="sm" lines={notes} />}
      </>
    );
  };
  return (
    <Diagram title="The four positions of the crank's woodruff key, facing the pulley end" width={640} height={610}>
      {({ arrow }) => (
        <>
          <Label x={320} y={26} anchor="middle" size="sm" tone="muted">facing the pulley end</Label>
          {panel(160, 160, [-1, 0], "Key left, at 9 o'clock", ['#1 and #3 TDC'])}
          {panel(480, 160, [0, -1], "Key up, at 12 o'clock", ['timing marks line up'])}
          {panel(480, 430, [1, 0], "Key right, at 3 o'clock", ['#2 and #4 TDC'])}
          {panel(160, 430, [0, 1], "Key down, at 6 o'clock", ['all 4 valves closed', 'on one side'], ['Not TDC: pistons halfway, going opposite ways.', 'Check that all four rockers have play.'])}
          <Arrow d="M294,160 H346" id={arrow} />
          <Arrow d="M480,258 V318" id={arrow} />
          <Arrow d="M346,430 H294" id={arrow} />
          <Arrow d="M160,300 V258" id={arrow} />
          <Label x={320} y={290} anchor="middle" size="sm" tone="muted">turning clockwise</Label>
        </>
      )}
    </Diagram>
  );
}

/** F1: the small deflector tin in the underside of each head, seen from below, and the air path it makes. */
export function HeadDeflector() {
  const fins = [0, 1, 2, 3, 4, 5, 6, 7];
  /** The tin: a plate with two legs on each side. */
  const tin = (cx: number, cy: number, slot = false) => (
    <>
      {[-1, 1].flatMap((sx) => [-14, 14].map((dy) => (
        <R key={`${sx}${dy}`} x={sx < 0 ? cx - 50 : cx + 28} y={cy + dy - 4} width={22} height={8} rx={2} className="dg-part dg-blue" />
      )))}
      <R x={cx - 30} y={cy - 30} width={60} height={60} rx={4} className="dg-part dg-blue" />
      {slot && <R x={cx - 5} y={cy - 32} width={10} height={36} rx={4} className="dg-hole" />}
    </>
  );
  const cx = 180;
  const cy = 160;
  const ax = 530;
  return (
    <Diagram title="Small head deflector tin in the underside of the head" width={720} height={450}>
      {({ arrowBlue }) => (
        <>
          <Label x={cx} y={34} anchor="middle" size="lg" weight="bold">underside of the head</Label>
          <R x={40} y={90} width={280} height={140} rx={10} className="dg-part dg-case" />
          {/* the open gap in the middle, and the fins on both sides of it */}
          <R x={cx - 24} y={96} width={48} height={128} className="dg-hole" />
          {fins.map((i) => (
            <g key={i}>
              <line x1={52} y1={104 + i * 16} x2={cx - 24} y2={104 + i * 16} className="dg-hatch" />
              <line x1={cx + 24} y1={104 + i * 16} x2={308} y2={104 + i * 16} className="dg-hatch" />
            </g>
          ))}
          {tin(cx, cy)}
          <Leader x1={cx} y1={216} x2={cx - 46} y2={262} />
          <Label x={cx - 50} y={278} anchor="middle" size="sm">gap between the two cylinders</Label>
          <Leader x1={cx + 42} y1={146} x2={cx + 90} y2={76} />
          <Label x={cx + 94} y={70} anchor="middle" size="sm">four legs</Label>
          <Leader x1={76} y1={120} x2={66} y2={78} />
          <Label x={62} y={70} anchor="middle" size="sm">fins</Label>

          <Label x={ax} y={34} anchor="middle" size="lg" weight="bold">air path</Label>
          <Label x={ax} y={56} anchor="middle" size="sm" tone="muted">side view</Label>
          <R x={ax - 140} y={96} width={116} height={100} rx={8} className="dg-part dg-case" />
          <R x={ax + 24} y={96} width={116} height={100} rx={8} className="dg-part dg-case" />
          <Label x={ax - 82} y={150} anchor="middle" tone="muted">head</Label>
          <Label x={ax + 82} y={150} anchor="middle" tone="muted">head</Label>
          <R x={ax - 34} y={218} width={68} height={7} rx={2} className="dg-part dg-blue" />
          {[-1, 1].map((s) => (
            <path key={s} d={`M${ax + s * 8},72 V198 Q${ax + s * 8},208 ${ax + s * 20},208 H${ax + s * 136}`} className="dg-flow dg-flow-blue dg-air" markerEnd={`url(#${arrowBlue})`} />
          ))}
          <Label x={ax} y={250} anchor="middle" size="sm" lines={['small head deflector tin', 'turns the air along the bottom of the head']} />

          {tin(130, 350, true)}
          <Label x={196} y={346} weight="bold">1 and 2 side</Label>
          <Label x={196} y={364} size="sm">slot for the thermostat rod</Label>
          {tin(460, 350)}
          <Label x={526} y={346} weight="bold">3 and 4 side</Label>
          <Label x={526} y={364} size="sm">solid</Label>
        </>
      )}
    </Diagram>
  );
}
