import { useId } from 'react';
import { path, view } from '../../../scripts/diagram-art';
import { HEAD, HEAD_FINS, headView, NOSE_BOX, NOSE_R, NOSE_Y, noseView, ROCKER, ROCKER_P, rockerView } from './art-top';
import { Arrow, Art, Diagram, Label, Leader } from './kit';
import { Shaded, solids } from './solids';

/** C8: rocker geometry at half of total valve lift, and the stand shims that raise the rocker shaft. */
export function RockerGeometry() {
  const v = rockerView;
  const top = 50;
  const q = ROCKER_P;
  const p = (x: number, y: number, z: number): [number, number] => { const r = v.at(x, y, z); return [r[0], r[1] + top]; };
  const [shaft, push, screw, tip, shim] = [p(4, -34, 6), p(q.push - 12, 0, -66), p(q.valve + 9, 0, -34), p(q.valve - 9, 0, -78), p(40, 20, -110)];
  const plane = (z: number) => [p(q.valve - 40, 0, z), p(q.valve + 62, 0, z)];
  const [a, b] = [plane(q.tip + 3), plane(q.tip - 4)];
  return (
    <Diagram title="Rocker geometry: the end of the adjuster screw parallel with the valve tip at half of total valve lift" width={640} height={440}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="rocker-geometry" {...ROCKER} />
            <Shaded>{q.shims.slice(0, 2).map((z) => <v.Box key={z} center={[0, 52, z + 3]} size={[84, 62, 5]} metal="blue" />)}</Shaded>
          </g>
          {[a, b].map(([l, r], k) => <path key={k} d={`M${l.join()} L${r.join()}`} className="dg-plane" />)}
          <Leader x1={shaft[0]} y1={shaft[1]} x2={320} y2={62} />
          <Label x={326} y={58} weight="bold">rocker shaft</Label>
          <Leader x1={push[0]} y1={push[1]} x2={62} y2={120} />
          <Label x={14} y={112}>pushrod</Label>
          <Leader x1={screw[0]} y1={screw[1]} x2={500} y2={134} />
          <Label x={506} y={134}>adjuster screw</Label>
          <Label x={b[1][0] + 8} y={a[1][1] - 12} weight="bold" tone="blue" lines={['parallel with', 'the valve tip']} />
          <Label x={b[1][0] + 8} y={a[1][1] + 27} size="sm" lines={['at half of', 'total valve lift']} />
          <Leader x1={tip[0]} y1={tip[1]} x2={tip[0] - 20} y2={tip[1] + 2} />
          <Label x={tip[0] - 23} y={tip[1] + 6} size="sm" anchor="end">valve tip</Label>
          <Arrow d={`M${p(-52, 34, -98).join()} L${p(-52, 34, -34).join()}`} id={arrow} />
          <Label x={p(-60, 34, -70)[0]} y={p(-60, 34, -70)[1]} anchor="end" size="sm" lines={['raise the', 'rockers']} />
          <Leader x1={shim[0]} y1={shim[1]} x2={326} y2={392} />
          <Label x={286} y={412} weight="bold" tone="blue">rocker stand shims</Label>
          <Label x={20} y={382} tone="muted">head</Label>
        </>
      )}
    </Diagram>
  );
}

/** C9: the four positions of the crank's woodruff key, facing the pulley end (cylinder 4 left, cylinder 2 right). */
export function CrankKeyTdc() {
  const v = noseView;
  const id = `${useId().replace(/:/g, '')}engine`;
  const [cx, cy] = v.at(0, NOSE_Y, 0);
  const [, seam] = v.at(0, 0, 0);
  /** `deg` is where the key points, counted from 3 o'clock, going up. */
  const panel = (x: number, y: number, deg: number, clock: string, what: string[], notes: string[] = []) => {
    const a = (deg * Math.PI) / 180;
    const key = v.at(NOSE_R * Math.cos(a), NOSE_Y, NOSE_R * Math.sin(a));
    return (
      <g key={clock} transform={`translate(${x} ${y})`}>
        <Label x={136} y={-14 - (what.length - 1) * 26} anchor="middle" size="lg" weight="bold" lines={what} />
        <use href={`#${id}`} />
        <path d={`M${cx},${seam - 62} V${cy - NOSE_R - 1} M${cx},${cy + NOSE_R + 1} V${seam + 62}`} className="dg-split" />
        {([['4', 32], ['2', 240]] as const).map(([n, nx]) => (
          <g key={n}>
            <circle cx={nx} cy={68} r={16} className="dg-part dg-gauge" />
            <Label x={nx} y={76} anchor="middle" size="lg" weight="bold">{n}</Label>
          </g>
        ))}
        <rect x={key[0] - 13} y={key[1] - 7} width={26} height={14} rx={2} transform={`rotate(${-deg} ${key[0]} ${key[1]})`} className="dg-part dg-blue" />
        <Label x={136} y={166} anchor="middle" weight="bold" tone="blue">{clock}</Label>
        {notes.length > 0 && <Label x={150} y={188} anchor="middle" size="sm" lines={notes} />}
      </g>
    );
  };
  return (
    <Diagram title="The four positions of the crank's woodruff key, facing the pulley end" width={640} height={640}>
      {({ arrow }) => (
        <>
          <defs><g id={id}><Art id="crank-key-tdc" {...NOSE_BOX} /></g></defs>
          <Label x={320} y={24} anchor="middle" tone="muted">facing the pulley end</Label>
          {panel(14, 84, 180, "Key left, at 9 o'clock", ['#1 and #3 TDC'])}
          {panel(354, 84, 90, "Key up, at 12 o'clock", ['timing marks line up'])}
          {panel(354, 388, 0, "Key right, at 3 o'clock", ['#2 and #4 TDC'])}
          {panel(14, 388, -90, "Key down, at 6 o'clock", ['all 4 valves closed', 'on one side'], ['Not TDC: pistons halfway, going opposite ways.', 'Check that all four rockers have play.'])}
          <Arrow d="M296,152 H344" id={arrow} />
          <Arrow d="M490,268 V338" id={arrow} />
          <Arrow d="M344,456 H296" id={arrow} />
          <Arrow d="M150,322 V268" id={arrow} />
          <Label x={320} y={300} anchor="middle" tone="muted">turning clockwise</Label>
        </>
      )}
    </Diagram>
  );
}

/** F1: the small deflector tin in the underside of each head, seen from below, and the air path it makes. */
export function HeadDeflector() {
  const v = headView;
  const top = 62;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  /** The tin's four legs lie between the fins, so only their tops show. They're halfway between two fins. */
  const legs = [HEAD_FINS[4] + 10, HEAD_FINS[2] + 10];
  const leg = (s: number, y: number) => path(([[s * 30, y - 4], [s * 62, y - 4], [s * 62, y + 4], [s * 30, y + 4]] as const).map(([x, q]) => v.at(x, q, 22)));
  const middle = (legs[0] + legs[1]) / 2;
  const [finAt, legAt, gapAt] = [p(-110, HEAD_FINS[6], 22), p(54, legs[0], 22), p(-2, HEAD_FINS[0] - 4, 1)];
  /** A tin on its own: a plate with two legs on each side. */
  const tin = (x: number, y: number, slot: boolean) => {
    const w = view({ yaw: -14, tilt: 48, scale: 1.1, x, y });
    const { Prism } = solids(w);
    return (
      <Shaded>
        {[18, -18].flatMap((q) => [-1, 1].map((s) => <w.Box key={`${q}${s}`} center={[s * 46, q, 0]} size={[34, 9, 5]} metal="blue" />))}
        <Prism axis="z" from={-3} to={3} metal="blue" points={slot ? [[-32, -32], [32, -32], [32, 32], [6, 32], [6, -2], [-6, -2], [-6, 32], [-32, 32]] : [[-32, -32], [32, -32], [32, 32], [-32, 32]]} />
      </Shaded>
    );
  };
  const ax = 494;
  // The head from the side: one block on each side of the gap, with its fins along the bottom.
  const sv = view({ yaw: 0, tilt: 8, scale: 1, x: ax, y: 176 });
  return (
    <Diagram title="Small head deflector tin in the underside of the head" width={640} height={530}>
      {({ arrowBlue }) => (
        <>
          <Label x={165} y={28} anchor="middle" size="lg" weight="bold">underside of the head</Label>
          <g transform={`translate(0 ${top})`}>
            <Art id="head-deflector" {...HEAD} />
            {legs.flatMap((y) => [-1, 1].map((s) => <path key={`${s}${y}`} d={leg(s, y)} className="dg-part dg-blue" />))}
            <Shaded><v.Box center={[0, middle, 24]} size={[62, 58, 4]} metal="blue" /></Shaded>
          </g>
          <Leader x1={finAt[0]} y1={finAt[1]} x2={46} y2={62} />
          <Label x={30} y={56}>fins</Label>
          <Leader x1={legAt[0]} y1={legAt[1]} x2={250} y2={62} />
          <Label x={232} y={56}>four legs</Label>
          <Leader x1={gapAt[0]} y1={gapAt[1]} x2={128} y2={318} />
          <Label x={14} y={334} size="sm">gap between the two cylinders</Label>

          <Label x={ax} y={28} anchor="middle" size="lg" weight="bold">air path</Label>
          <Label x={ax} y={52} anchor="middle" size="sm" tone="muted">side view</Label>
          <Shaded>
            {[-1, 1].map((s) => (
              <g key={s}>
                <sv.Box center={[s * 80, 20, 40]} size={[108, 40, 88]} metal="aluminum" />
              </g>
            ))}
            <sv.Box center={[0, 0, -38]} size={[72, 30, 6]} metal="blue" />
          </Shaded>
          {[-1, 1].map((s) => <Label key={s} x={ax + s * 80} y={142} anchor="middle" tone="muted">head</Label>)}
          {[-1, 1].map((s) => (
            <path key={s} d={`M${ax + s * 9},66 V184 Q${ax + s * 9},196 ${ax + s * 22},196 H${ax + s * 134}`} className="dg-flow dg-flow-blue dg-air" style={{ strokeWidth: 3 }} markerEnd={`url(#${arrowBlue})`} />
          ))}
          <Label x={ax} y={244} anchor="middle" size="sm" weight="bold">small head deflector tin</Label>
          <Label x={ax} y={262} anchor="middle" size="sm" lines={['turns the air along', 'the bottom of the head']} />

          {tin(92, 432, true)}
          <Label x={92} y={506} anchor="middle" size="sm" lines={['slot for the thermostat rod']} />
          <Label x={92} y={376} anchor="middle" weight="bold">1 and 2 side</Label>
          {tin(330, 432, false)}
          <Label x={330} y={376} anchor="middle" weight="bold">3 and 4 side</Label>
          <Label x={330} y={506} anchor="middle" size="sm">solid</Label>
        </>
      )}
    </Diagram>
  );
}
