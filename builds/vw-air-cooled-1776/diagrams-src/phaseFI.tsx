import { Arrow, C, Diagram, Label, Leader, Num, P, R } from './kit';

/** Hex nut seen from the side. */
function Nut({ x, y, w = 22, h = 12 }: { x: number; y: number; w?: number; h?: number }) {
  return <R x={x - w / 2} y={y} width={w} height={h} rx={2} />;
}

/** F5: case, gasket, oil deflector plate, second gasket, stand, spring washers and nuts, exploded upward. */
export function AlternatorStandStack() {
  const cx = 230;
  const studs = [cx - 110, cx + 110];
  return (
    <Diagram title="Alternator stand stack: gasket, oil deflector plate, and stand on the case studs" height={520}>
      {({ arrow }) => (
        <>
          {/* case flange with two of the four studs */}
          <R x={cx - 160} y={440} width={320} height={46} rx={4} className="dg-part dg-case" />
          <Label x={cx + 176} y={470} tone="muted">case</Label>
          {studs.map((sx) => (
            <R key={sx} x={sx - 4} y={150} width={8} height={290} className="dg-part dg-shaft" />
          ))}
          <Label x={cx - 150} y={146} anchor="end" size="sm" tone="muted">four studs</Label>
          {/* gasket */}
          <R x={cx - 140} y={400} width={280} height={6} rx={2} className="dg-part dg-gasket" />
          <Num x={cx - 186} y={403} n="1" />
          <Label x={cx + 156} y={408}>gasket</Label>
          {/* oil deflector plate, louvers down */}
          <P d={`M${cx - 140},366 h280 v8 h-280 z`} className="dg-part dg-hl" />
          {[-54, -14, 26].map((dx) => <P key={dx} d={`M${cx + dx},374 h28 v12 q-20,0 -28,-12 z`} className="dg-part dg-hl" />)}
          <Num x={cx - 186} y={370} n="2" />
          <Label x={cx + 156} y={376} weight="bold">oil deflector plate</Label>
          <Label x={cx + 156} y={392} size="sm" tone="blue">louvers down</Label>
          {/* second gasket, only if the plate takes one */}
          <R x={cx - 140} y={290} width={280} height={6} rx={2} className="dg-part dg-ghost" />
          <Num x={cx - 186} y={293} n="3" />
          <Label x={cx + 156} y={298} size="sm" lines={['a second gasket if your', 'plate takes one']} />
          {/* stand with oil filler */}
          <P d={`M${cx - 140},262 h280 v-18 h-80 v-70 a60,60 0 0 0 -120,0 v70 h-80 z`} />
          <R x={cx - 120} y={110} width={40} height={64} rx={4} />
          <Num x={cx - 186} y={250} n="4" />
          <Label x={cx + 156} y={258} weight="bold">alternator stand</Label>
          <Leader x1={cx - 100} y1={112} x2={cx - 60} y2={80} />
          <Label x={cx - 54} y={78}>oil filler</Label>
          {/* spring washers and nuts above the stand feet */}
          {studs.map((sx) => (
            <g key={sx}>
              <R x={sx - 12} y={212} width={24} height={4} rx={1} className="dg-part dg-blue" />
              <Nut x={sx} y={190} />
            </g>
          ))}
          <Num x={cx - 186} y={204} n="5" />
          <Label x={cx + 156} y={200} lines={['spring washers', 'M8 nuts']} />
          <Arrow d={`M${cx - 224},430 V196`} id={arrow} />
          <Label x={30} y={510} size="sm" tone="muted">Shown apart. Each part goes down over the studs onto the one below it.</Label>
        </>
      )}
    </Diagram>
  );
}

/** F4: the alternator shaft from the pulley end: alternator (slots down), backing plate, fan hub, fan, washer, fan nut. */
export function AlternatorFanStack() {
  const y = 170;
  return (
    <Diagram title="Alternator, backing plate, fan hub, fan, washer, and fan nut on the alternator shaft" height={360}>
      {() => (
        <>
          {/* shaft */}
          <line x1={40} y1={y} x2={600} y2={y} className="dg-axis" />
          {/* pulley */}
          <P d={`M40,${y - 40} l26,30 v20 l-26,30 z`} className="dg-part dg-ghost" />
          <Label x={50} y={y - 54} size="sm" tone="muted">pulley</Label>
          {/* alternator with strap and slots on the bottom */}
          <R x={80} y={y - 66} width={150} height={132} rx={20} />
          <Label x={140} y={y - 6} anchor="middle" weight="bold">alternator</Label>
          <R x={204} y={y - 72} width={14} height={144} rx={3} className="dg-part dg-blue" />
          <Label x={211} y={y - 82} anchor="middle" size="sm">strap</Label>
          {[96, 116, 136, 156].map((sx) => (
            <R key={sx} x={sx} y={y + 54} width={10} height={12} className="dg-slot" />
          ))}
          <Leader x1={161} y1={y + 66} x2={176} y2={y + 104} />
          <Label x={120} y={y + 122} weight="bold" tone="blue">cooling slots facing down</Label>
          {/* backing plate */}
          <R x={258} y={y - 96} width={10} height={192} rx={3} />
          <Label x={263} y={y - 108} anchor="middle" size="sm">backing plate</Label>
          {/* fan hub */}
          <R x={296} y={y - 30} width={40} height={60} rx={6} className="dg-part dg-alu" />
          <Label x={316} y={y + 52} anchor="middle" size="sm">fan hub</Label>
          {/* fan */}
          <R x={366} y={y - 110} width={44} height={220} rx={8} className="dg-part dg-hl" />
          <Label x={388} y={y - 122} anchor="middle" weight="bold">36mm fan</Label>
          {/* washer and nut */}
          <R x={438} y={y - 22} width={6} height={44} rx={1} />
          <Label x={441} y={y + 44} anchor="middle" size="sm">washer</Label>
          <P d={`M470,${y - 18} h22 l8,9 v18 l-8,9 h-22 z`} />
          <Label x={485} y={y - 30} anchor="middle" size="sm">fan nut</Label>
          <Label x={30} y={344} size="sm" tone="muted">Shown apart, along the alternator shaft. The shroud is left out.</Label>
        </>
      )}
    </Diagram>
  );
}

/** I1: shims between the alternator pulley halves and under the nut, and the belt check halfway between the pulleys. */
export function BeltShims() {
  const y = 150;
  return (
    <Diagram title="Alternator pulley shims, and checking the belt halfway between the two pulleys" width={780} height={380}>
      {({ arrow }) => (
        <>
          {/* left: pulley halves in section, shims between, spare shims under the nut */}
          <R x={30} y={y - 6} width={230} height={12} className="dg-part dg-shaft" />
          <P d={`M70,${y - 80} l30,60 v40 l-30,60 z`} />
          <P d={`M140,${y - 80} l-30,60 v40 l30,60 z`} />
          {[0, 1, 2].map((i) => (
            <R key={i} x={101 + i * 3} y={y - 22} width={2} height={44} className="dg-part dg-blue" />
          ))}
          <Label x={105} y={y - 92} anchor="middle" weight="bold">alternator pulley halves</Label>
          <Leader x1={104} y1={y + 22} x2={104} y2={y + 108} />
          <Label x={60} y={y + 126} size="sm">shims</Label>
          {[0, 1].map((i) => (
            <R key={i} x={150 + i * 3} y={y - 22} width={2} height={44} className="dg-part dg-blue" />
          ))}
          <P d={`M162,${y - 18} h22 l8,9 v18 l-8,9 h-22 z`} />
          <Leader x1={152} y1={y - 22} x2={190} y2={y - 64} />
          <Label x={160} y={y - 70} size="sm" lines={['spare shims go under', 'the alternator pulley nut']} />
          {/* right: belt between crank pulley and alternator pulley */}
          <C cx={520} cy={y - 60} r={34} />
          <Label x={566} y={y - 56} size="sm">alternator pulley</Label>
          <C cx={520} cy={y + 150} r={64} />
          <Label x={596} y={y + 154} size="sm">crank pulley</Label>
          <P d={`M486,${y - 60} L456,${y + 150}`} className="dg-wire" />
          <P d={`M554,${y - 60} Q534,${y + 45} 584,${y + 150}`} className="dg-wire" />
          <P d={`M554,${y - 60} L584,${y + 150}`} className="dg-part dg-ghost" />
          <Arrow d={`M630,${y + 45} H${586}`} id={arrow} />
          <Label x={640} y={y + 40} size="sm" lines={['halfway between', 'the two pulleys']} anchor="start" />
          <Label x={640} y={y + 82} size="sm" weight="bold">belt deflection</Label>
          <Label x={30} y={366} size="sm" tone="muted">Fewer shims between the halves make the belt tighter.</Label>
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
        <P d={poly([...curve, ...[...lip].reverse()])} className="dg-part dg-shaft" />
        <path d={`M${curve.join(' L')}`} className="dg-path" style={{ strokeDasharray: 'none', strokeWidth: 3 }} />
      </g>
    );
  };
  const stud = (x: number, y: number) => {
    const foot = at(x, y, 6);
    const top = at(x, y, 62);
    return (
      <g key={`${x},${y}`}>
        <P d={`M${(foot.x - 10).toFixed(1)},${foot.y.toFixed(1)} V${top.y.toFixed(1)} h20 V${foot.y.toFixed(1)} a10,7.5 0 0 1 -20,0 z`} className="dg-part dg-shaft" />
        {[8, 14, 20, 26, 32, 38].map((d) => <path key={d} d={`M${(top.x - 10).toFixed(1)},${(top.y + d).toFixed(1)} a10,5 0 0 0 20,0`} className="dg-hatch" fill="none" />)}
        <ellipse cx={top.x.toFixed(1)} cy={top.y.toFixed(1)} rx={10} ry={7.5} className="dg-part dg-shaft" />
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
          <Label x={235} y={30} anchor="middle" size="lg" weight="bold">seen from above the pulley end</Label>
          {/* case flange, gasket, and plate */}
          <P d={poly(outline([...square(104, 18, 0), ...square(104, 18, -44)]))} className="dg-part dg-case" />
          <P d={poly(square(104, 18, 0))} className="dg-part dg-case" />
          <P d={poly(square(104, 18, 3))} className="dg-part dg-gasket" />
          <P d={poly(square(102, 18, 6))} className="dg-part dg-hl" />
          <path d={poly(ring)} className="dg-hatch" fill="none" strokeLinejoin="round" />
          {louver(-34, -36)}
          {louver(8, -58)}
          {louver(50, -36)}
          {[[84, 84], [-84, 84], [84, -84], [-84, -84]].map(([x, y]) => stud(x, y))}
          {/* labels */}
          <Leader x1={curved.x} y1={curved.y} x2={70} y2={118} />
          <Label x={12} y={110} size="sm" weight="bold" tone="blue">curved edges on the left</Label>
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
