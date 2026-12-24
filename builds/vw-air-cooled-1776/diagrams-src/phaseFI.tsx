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
          {/* oil deflector plate with its stamp on top */}
          <P d={`M${cx - 140},366 h280 v8 h-280 z`} className="dg-part dg-hl" />
          <P d={`M${cx - 70},366 q70,-24 140,0`} className="dg-part dg-hl" />
          <R x={cx - 16} y={350} width={32} height={10} rx={2} className="dg-stamp" />
          <Num x={cx - 186} y={370} n="2" />
          <Label x={cx + 156} y={376} weight="bold">oil deflector plate</Label>
          <Leader x1={cx + 14} y1={352} x2={cx + 150} y2={346} />
          <Label x={cx + 156} y={350} size="sm" tone="blue">CCC stamp facing up</Label>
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
