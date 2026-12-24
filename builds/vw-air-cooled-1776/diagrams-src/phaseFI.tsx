import { useId } from 'react';
import { METALS, outline, path, type V3 } from '../../../scripts/diagram-art';
import { ALT_R, BELT, beltView, FAN, FAN_X, fanView, PULLEYS, SHIM_X, shimView, STAND, STAND_Z, standView } from './art-cooling';
import { Arrow, Art, Diagram, Label, Leader, Num, P, R } from './kit';
import { box2, solids } from './solids';

/** F5: case, gasket, oil deflector plate, second gasket, stand, spring washers and nuts, apart up the studs. */
export function AlternatorStandStack() {
  const v = standView;
  const top = 8;
  const Z = STAND_Z;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  const { Trace } = solids(v);
  const lx = 412;
  /** The right-hand corner of each layer. */
  const corner = (z: number) => p(98, 60, z);
  const layers: { n: string; z: number; name: string; bold?: boolean; blue?: string; more?: string }[] = [
    { n: '5', z: Z.nut + 6, name: 'M8 nuts' },
    { n: '4', z: Z.stand + 8, name: 'alternator stand', bold: true },
    { n: '3', z: Z.second, name: 'a second gasket if your', more: 'plate takes one' },
    { n: '2', z: Z.plate + 2, name: 'oil deflector plate', bold: true, blue: 'louvers down' },
    { n: '1', z: Z.gasket + 1, name: 'gasket' },
  ];
  const filler = p(-92, -4, 352);
  const washer = p(84 + 15, 84, Z.washer + 2);
  const louver = p(8, -78, Z.plate - 24);
  return (
    <Diagram title="Alternator stand stack: gasket, oil deflector plate, and stand on the case studs" height={520}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="alternator-stand-stack" {...STAND} />
            {/* second gasket, only if the plate takes one */}
            <Trace points={box2(-104, -104, 104, 104, 18).map(([x, y]): V3 => [x, y, Z.second])} className="dg-ghost" style={{ strokeWidth: 2 }} />
          </g>
          <Label x={p(-92, 0, 352)[0] - 4} y={18} anchor="middle">oil filler</Label>
          <Leader x1={filler[0]} y1={filler[1] - 2} x2={filler[0]} y2={24} />
          {layers.map((l) => {
            const [x, y] = l.n === '5' ? p(84 + 14, 84, l.z) : corner(l.z);
            return (
              <g key={l.n}>
                <Leader x1={x} y1={y} x2={lx - 14} y2={y} />
                <Num x={lx} y={y} n={l.n} />
                <Label x={lx + 20} y={y + 5} weight={l.bold ? 'bold' : undefined} size={l.more ? 'sm' : 'md'} lines={[l.name, ...(l.more ? [l.more] : [])]} />
              </g>
            );
          })}
          <Leader x1={washer[0]} y1={washer[1]} x2={lx + 14} y2={washer[1] + 6} />
          <Label x={lx + 20} y={washer[1] + 12}>spring washers</Label>
          <Leader x1={louver[0]} y1={louver[1]} x2={lx + 14} y2={corner(Z.plate)[1] + 24} />
          <Label x={lx + 20} y={corner(Z.plate)[1] + 27} weight="bold" tone="blue">louvers down</Label>
          <Label x={lx + 20} y={p(98, 60, -20)[1] + 5} tone="muted">case</Label>
          <Leader x1={p(-92, -84, 74)[0]} y1={p(-92, -84, 74)[1]} x2={82} y2={p(-92, -84, 74)[1] + 6} />
          <Label x={12} y={p(-92, -84, 74)[1] + 10} size="sm" tone="muted">four studs</Label>
          <Arrow d={`M36,${p(-92, -84, 74)[1] - 12} V150`} id={arrow} />
          <Label x={14} y={478} size="sm" tone="muted" lines={['Shown apart. Each part goes down over the studs', 'onto the one below it.']} />
        </>
      )}
    </Diagram>
  );
}

/** F4: the alternator shaft from the pulley end: alternator (slots down), backing plate, fan hub, fan, washer, fan nut. */
export function AlternatorFanStack() {
  const v = fanView;
  const top = 40;
  const X = FAN_X;
  const p = (x: number, y: number, z: number): [number, number] => { const q = v.at(x, y, z); return [q[0], q[1] + top]; };
  /** A slot in the bottom of the alternator, on its curved side. */
  const slot = (deg: number) => {
    const at = (x: number, d: number) => { const a = ((deg + d) * Math.PI) / 180; return v.at(x, ALT_R * Math.cos(a), ALT_R * Math.sin(a)); };
    return path([at(X.alt[0] + 14, -5), at(X.alt[0] + 60, -5), at(X.alt[0] + 60, 5), at(X.alt[0] + 14, 5)]);
  };
  const slots = [-86, -104, -122, -140];
  const from = p(X.alt[0] + 40, ALT_R * Math.cos((-122 * Math.PI) / 180), ALT_R * Math.sin((-122 * Math.PI) / 180));
  const names: [string, [number, number], number, number, 'bold'?][] = [
    ['strap', p((X.strap[0] + X.strap[1]) / 2, 0, ALT_R + 4), 0, 40],
    ['backing plate', p(X.plate, 0, 92), 0, 40],
    ['fan hub', p((X.hub[0] + X.hub[1]) / 2, 0, -28), 16, -76],
    ['36mm fan', p((X.fan[0] + X.fan[1]) / 2, 0, -106), 0, -30, 'bold'],
    ['washer', p(X.washer, 0, -24), -6, -66],
    ['fan nut', p((X.nut[0] + X.nut[1]) / 2, 0, -22), 14, -36],
  ];
  return (
    <Diagram title="Alternator, backing plate, fan hub, fan, washer, and fan nut on the alternator shaft" height={430}>
      {() => (
        <>
          <g transform={`translate(0 ${top})`}>
            <Art id="alternator-fan-stack" {...FAN} />
            {slots.map((d) => <path key={d} d={slot(d)} className="dg-part dg-slot" />)}
            <path d={path(outline([...v.circle('x', [X.pulley - 9, 0, 0], () => 46), ...v.circle('x', [X.pulley + 9, 0, 0], () => 46)]))} className="dg-ghost" />
          </g>
          <Label x={8} y={p(X.pulley, 0, 56)[1] - 6} size="sm" tone="muted">pulley</Label>
          <Label x={p(X.alt[0] + 26, 0, ALT_R)[0]} y={p(X.alt[0] + 26, 0, ALT_R)[1] - 14} anchor="middle" weight="bold">alternator</Label>
          {names.map(([name, [x, y], dx, dy, weight]) => (
            <g key={name}>
              <Leader x1={x} y1={y + (dy > 0 ? 3 : -3)} x2={x + dx} y2={y - dy + (dy > 0 ? 6 : -14)} />
              <Label x={x + dx} y={y - dy + (dy > 0 ? 0 : 2)} anchor="middle" weight={weight}>{name}</Label>
            </g>
          ))}
          <Leader x1={from[0]} y1={from[1]} x2={96} y2={350} />
          <Label x={20} y={370} weight="bold" tone="blue">cooling slots facing down</Label>
          <Label x={20} y={410} size="sm" tone="muted">Shown apart, along the alternator shaft. The shroud is left out.</Label>
        </>
      )}
    </Diagram>
  );
}

/** I1: shims between the alternator pulley halves and under the nut, and the belt check halfway between the pulleys. */
export function BeltShims() {
  const v = shimView;
  const top = 44;
  const X = SHIM_X;
  const p = (w: typeof v, x: number, y: number, z: number): [number, number] => { const q = w.at(x, y, z); return [q[0], q[1] + top]; };
  const [a, c] = [PULLEYS.alternator, PULLEYS.crank];
  // The belt runs around both pulleys, in the plane between their sides. Its outer straight runs leave each pulley at the same angle.
  const lean = Math.asin((c.r - a.r) / (a.z - c.z));
  const on = (q: typeof a, deg: number): [number, number] => p(beltView, (q.r - 3) * Math.cos(deg), -11, q.z + (q.r - 3) * Math.sin(deg));
  const arc = (q: typeof a, from: number, to: number) => Array.from({ length: 19 }, (_x, k) => on(q, from + ((to - from) * k) / 18));
  const over = arc(a, lean, Math.PI - lean);
  const under = arc(c, Math.PI - lean, 2 * Math.PI + lean);
  const [r1, r2] = [under[under.length - 1], over[0]];
  const mid: [number, number] = [(r1[0] + r2[0]) / 2, (r1[1] + r2[1]) / 2];
  const press = 20;
  const run = (qs: [number, number][]) => qs.map((q) => q.map((n) => n.toFixed(1)).join()).join(' L');
  const belt = `M${run(over)} L${run(under)} Q${mid[0] - press * 2},${mid[1]} ${r2.join()}`;
  const [halfA, halfB, shims, spare] = [p(v, X.back - 24, 0, 66), p(v, X.front + 28, 0, 66), p(v, X.between[1], 0, -25), p(v, X.spare[0], 0, -25)];
  return (
    <Diagram title="Alternator pulley shims, and checking the belt halfway between the two pulleys" width={640} height={440}>
      {({ arrow }) => (
        <>
          <g transform={`translate(0 ${top})`}><Art id="belt-shims" {...BELT} /></g>
          <Label x={150} y={26} anchor="middle" weight="bold">alternator pulley halves</Label>
          <Leader x1={halfA[0]} y1={halfA[1]} x2={96} y2={34} />
          <Leader x1={halfB[0]} y1={halfB[1]} x2={204} y2={34} />
          <Leader x1={shims[0]} y1={shims[1]} x2={shims[0]} y2={300} />
          <Label x={shims[0]} y={318} anchor="middle" weight="bold" tone="blue">shims</Label>
          <Leader x1={spare[0]} y1={spare[1]} x2={spare[0]} y2={318} />
          <Label x={spare[0] + 10} y={338} anchor="middle" size="sm" lines={['spare shims go under', 'the alternator pulley nut']} />
          <line x1={378} y1={20} x2={378} y2={380} className="dg-axis" />

          {/* the belt, pressed in on one side. The dashes show where it runs when nothing presses on it. */}
          <path d={`M${r1.join()} L${r2.join()}`} className="dg-ghost" />
          <path d={belt} className="dg-belt" />
          <Arrow d={`M${mid[0] + 40},${mid[1]} H${mid[0] - press + 9}`} id={arrow} />
          <Label x={632} y={mid[1] - 46} anchor="end" size="sm" lines={['halfway between', 'the two pulleys']} />
          <Label x={632} y={mid[1] + 30} anchor="end" weight="bold" lines={['belt', 'deflection']} />
          <Label x={478} y={18} anchor="middle">alternator pulley</Label>
          <Label x={478} y={386} anchor="middle">crank pulley</Label>
          <Label x={14} y={422} size="sm" tone="muted">Fewer shims between the halves make the belt tighter.</Label>
        </>
      )}
    </Diagram>
  );
}

/**
 * F5: which way the oil deflector plate goes. Left: the plate on the case flange in perspective, from above
 * and behind the pulley end. Right: a section seen from the pulley end.
 * In the drawing, x is toward the 1 and 2 side, y is toward the flywheel end, and z is up.
 */
export function OilDeflectorPlate() {
  const uid = useId().replace(/:/g, '');
  const metal = (k: 'case' | 'plate' | 'louver' | 'stud') => `url(#${uid}${k})`;
  const yaw = (-24 * Math.PI) / 180;
  const tilt = (50 * Math.PI) / 180;
  const at = (x: number, y: number, z = 0) => {
    const u = x * Math.cos(yaw) - y * Math.sin(yaw);
    const v = x * Math.sin(yaw) + y * Math.cos(yaw);
    return { x: 235 + u * 1.2, y: 235 - (v * Math.sin(tilt) + z * Math.cos(tilt)) * 1.2 };
  };
  const pt = (x: number, y: number, z = 0) => { const q = at(x, y, z); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; };
  const poly = (points: string[]) => `M${points.join(' L')} z`;
  /** The outside edge around a set of points, to draw a solid block. */
  const outline = (points: string[]) => {
    const ps = points.map((s) => s.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = (list: number[][]) => {
      const out: number[][] = [];
      for (const q of list) {
        while (out.length > 1) {
          const [a, b] = out.slice(-2);
          if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
          out.pop();
        }
        out.push(q);
      }
      return out.slice(0, -1);
    };
    return [...half(ps), ...half([...ps].reverse())].map((q) => q.join(','));
  };
  const steps = Array.from({ length: 13 }, (_x, k) => k / 12);
  /** A square with round corners, flat at height z. */
  const square = (half: number, r: number, z: number) =>
    [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([sx, sy, from]) =>
      [0, 30, 60, 90].map((d) => { const a = ((from + d) * Math.PI) / 180; return pt(sx * (half - r) + r * Math.cos(a), sy * (half - r) + r * Math.sin(a), z); }));
  /** The raised ring steps in around each stud. */
  const ring = [[-52, 78], [52, 78], [56, 56], [78, 52], [78, -52], [56, -56], [52, -78], [-52, -78], [-56, -56], [-78, -52], [-78, 52], [-56, 56]].map(([x, y]) => pt(x, y, 6));
  /** A louver: the metal drops from the curved edge on the left to a lip under the straight edge on the right. */
  const louver = (x: number, front: number) => {
    const back = 46;
    const y = (k: number) => back + (front - back) * k;
    const curve = steps.map((k) => pt(x - 32 * Math.sin(Math.PI * k), y(k), 6));
    const lip = steps.map((k) => pt(x - 13 * Math.sin(Math.PI * k), y(k), 6 - 12 * Math.sin(Math.PI * k)));
    return (
      <g key={x}>
        <P d={poly([...curve, ...[...steps].reverse().map((k) => pt(x, y(k), 6))])} className="dg-part dg-slot" />
        <P d={poly([...curve, ...[...lip].reverse()])} style={{ fill: metal('louver') }} />
        <path d={`M${curve.join(' L')}`} className="dg-path" style={{ strokeDasharray: 'none', strokeWidth: 3 }} />
      </g>
    );
  };
  const stud = (x: number, y: number) => {
    const foot = at(x, y, 6);
    const top = at(x, y, 62);
    return (
      <g key={`${x},${y}`}>
        <P d={`M${(foot.x - 10).toFixed(1)},${foot.y.toFixed(1)} V${top.y.toFixed(1)} h20 V${foot.y.toFixed(1)} a10,7.5 0 0 1 -20,0 z`} style={{ fill: metal('stud') }} />
        {[8, 14, 20, 26, 32, 38].map((d) => <path key={d} d={`M${(top.x - 10).toFixed(1)},${(top.y + d).toFixed(1)} a10,5 0 0 0 20,0`} className="dg-hatch" fill="none" />)}
        <ellipse cx={top.x.toFixed(1)} cy={top.y.toFixed(1)} rx={10} ry={7.5} className="dg-part" style={{ fill: METALS.steel[0] }} />
      </g>
    );
  };
  const long = at(8, -58, 6);
  const curved = at(-66, 6, 6);
  const straight = at(52, -10, 6);
  const sx = 520;
  const sy = 190;
  return (
    <Diagram title="Which way the oil deflector plate goes" width={800} height={470}>
      {({ arrowBlue }) => (
        <>
          {/* the metal surfaces: light from the upper left, as in the other diagrams */}
          <defs>
            {([['case', 'aluminum', 0, 0, 1, 1], ['plate', 'steel', 0, 0, 1, 1], ['louver', 'steel', 0, 0, 1, 0], ['stud', 'steel', 0, 0, 1, 0]] as const).map(([k, m, x1, y1, x2, y2]) => (
              <linearGradient key={k} id={`${uid}${k}`} x1={x1} y1={y1} x2={x2} y2={y2}>
                {(k === 'stud' ? [METALS[m][1], METALS[m][0], METALS[m][1], METALS[m][2]] : k === 'louver' ? [METALS[m][2], METALS[m][1], METALS[m][0]] : [METALS[m][0], METALS[m][1]]).map((c, i, all) => <stop key={i} offset={i / (all.length - 1)} stopColor={c} />)}
              </linearGradient>
            ))}
          </defs>
          <Label x={235} y={30} anchor="middle" size="lg" weight="bold">seen from above the pulley end</Label>
          {/* case flange, gasket, and plate */}
          <P d={poly(outline([...square(104, 18, 0), ...square(104, 18, -44)]))} style={{ fill: metal('case') }} />
          <P d={poly(square(104, 18, 0))} style={{ fill: metal('case') }} />
          <P d={poly(square(104, 18, 3))} className="dg-part dg-gasket" />
          <P d={poly(square(102, 18, 6))} style={{ fill: metal('plate') }} />
          <path d={poly(ring)} className="dg-hatch" fill="none" strokeLinejoin="round" />
          {louver(-34, -36)}
          {louver(8, -58)}
          {louver(50, -36)}
          {[[84, 84], [-84, 84], [84, -84], [-84, -84]].map(([x, y]) => stud(x, y))}
          {/* labels */}
          <Leader x1={curved.x} y1={curved.y} x2={70} y2={118} />
          <Label x={12} y={92} size="sm" weight="bold" tone="blue" lines={['curved edges', 'on the left']} />
          <Leader x1={straight.x} y1={straight.y} x2={400} y2={318} />
          <Label x={404} y={326} size="sm" weight="bold" tone="blue" lines={['straight, open edges', 'on the right']} />
          <Leader x1={long.x} y1={long.y} x2={250} y2={420} />
          <Label x={235} y={438} anchor="middle" size="sm">the longer end of the middle louver points to the pulley</Label>
          <Label x={10} y={262} size="sm" tone="muted" lines={['3 and 4', 'side']} />
          <Label x={410} y={190} size="sm" tone="muted" lines={['1 and 2', 'side']} />
          <Label x={92} y={390} size="sm" tone="muted">pulley end</Label>
          <Label x={300} y={74} size="sm" tone="muted">flywheel end</Label>

          <Label x={sx + 120} y={30} anchor="middle" size="lg" weight="bold">side view</Label>
          <Label x={sx + 120} y={sy - 46} anchor="middle" size="sm" tone="muted">alternator stand</Label>
          <R x={sx} y={sy} width={240} height={6} className="dg-part dg-hl" />
          {[24, 92, 160].map((dx) => (
            <g key={dx}>
              <R x={sx + dx + 6} y={sy - 2} width={44} height={10} className="dg-hole" style={{ stroke: 'none' }} />
              <path d={`M${sx + dx + 5},${sy + 3} Q${sx + dx + 14},${sy + 30} ${sx + dx + 44},${sy + 32}`} className="dg-shell" />
              <path d={`M${sx + dx + 30},${sy + 16} h30`} className="dg-flow dg-flow-blue" markerEnd={`url(#${arrowBlue})`} />
            </g>
          ))}
          <Label x={sx + 120} y={sy + 64} anchor="middle" weight="bold" tone="blue">louvers down</Label>
          <Label x={sx + 120} y={sy + 90} anchor="middle" size="sm" tone="muted">case</Label>
          <Label x={sx - 4} y={sy - 16} size="sm">3 and 4 side</Label>
          <Label x={sx + 244} y={sy - 16} anchor="end" size="sm">1 and 2 side</Label>
        </>
      )}
    </Diagram>
  );
}
