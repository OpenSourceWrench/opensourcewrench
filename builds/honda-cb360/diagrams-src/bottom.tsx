import { Arrow, C, Diagram, Label, Leader, P, R } from './kit';

/** B1: The crank's four bearings, with the cam chain sprocket between the two needle bearings. */
export function CrankBearings() {
  const y = 150;
  const bearing = (x: number, kind: 'ball' | 'needle') => (
    <g key={x}>
      <R x={x - 15} y={y - 42} width={30} height={84} rx={4} className={kind === 'ball' ? 'dg-part dg-hl' : 'dg-part dg-bronze'} />
      <C cx={x} cy={y - 50} r={5} className="dg-part dg-dowel" />
    </g>
  );
  return (
    <Diagram title="Crank bearings and cam chain sprocket" height={310}>
      {() => (
        <>
          <line x1={20} y1={y} x2={620} y2={y} className="dg-axis" />
          {/* shaft, with the left end tapered for the AC generator rotor */}
          <P d={`M40,${y - 8} L70,${y - 12} H580 V${y + 12} H70 L40,${y + 8} z`} className="dg-part dg-shaft" />
          {/* webs and rods */}
          {[150, 230, 410, 490].map((x) => (
            <R key={x} x={x - 10} y={y - 56} width={20} height={112} rx={6} />
          ))}
          {[190, 450].map((x) => (
            <g key={x}>
              <line x1={x} y1={y} x2={x} y2={y - 90} className="dg-rod" />
              <C cx={x} cy={y} r={13} className="dg-part dg-journal" />
            </g>
          ))}
          {bearing(95, 'ball')}
          {bearing(270, 'needle')}
          {bearing(370, 'needle')}
          {bearing(545, 'ball')}
          {/* cam chain sprocket */}
          <R x={305} y={y - 34} width={30} height={68} rx={3} />
          <line x1={320} y1={y - 34} x2={320} y2={y + 34} className="dg-teeth" />

          <Leader x1={190} y1={y - 70} x2={190} y2={36} />
          <Label x={190} y={30} anchor="middle" size="sm">rods</Label>
          <Leader x1={320} y1={y - 34} x2={320} y2={56} />
          <Label x={320} y={50} anchor="middle" size="sm" weight="bold">cam chain sprocket</Label>
          <Leader x1={545} y1={y - 55} x2={545} y2={36} />
          <Label x={545} y={30} anchor="middle" size="sm">dowel</Label>

          <Label x={95} y={222} anchor="middle" size="sm" weight="bold">ball bearing</Label>
          <Label x={270} y={222} anchor="middle" size="sm" weight="bold">needle bearing</Label>
          <Label x={370} y={244} anchor="middle" size="sm" weight="bold">needle bearing</Label>
          <Label x={545} y={222} anchor="middle" size="sm" weight="bold">ball bearing</Label>

          <Label x={24} y={262} size="sm" tone="muted">left end of the crank</Label>
          <Label x={24} y={278} size="sm" tone="muted">AC generator rotor</Label>
          <Label x={616} y={262} anchor="end" size="sm" tone="muted">right end of the crank</Label>
          <Label x={616} y={278} anchor="end" size="sm" tone="muted">primary drive gear</Label>
        </>
      )}
    </Diagram>
  );
}

/** B4, D1, D6: The cam chain and tensioner parts, seen from the right side, front on the left. */
export function CamChainParts() {
  return (
    <Diagram title="Cam chain, chain guide, and tensioner parts, seen from the right side" height={440}>
      {({ arrow }) => (
        <>
          <Label x={30} y={30} weight="bold">front</Label>
          <Label x={610} y={30} anchor="end" weight="bold">back</Label>
          <Label x={320} y={30} anchor="middle" size="sm" tone="muted">seen from the right side</Label>

          {/* sprockets and chain */}
          <C cx={320} cy={100} r={38} className="dg-part dg-alu" />
          <C cx={320} cy={330} r={22} className="dg-part dg-alu" />
          <path d="M282,100 L298,330 A22,22 0 0,0 342,330 L358,100 A38,38 0 0,0 282,100" className="dg-teeth" />

          {/* chain guide on the front run */}
          <R x={264} y={150} width={14} height={150} rx={6} className="dg-part dg-hl" />
          {/* slipper on the back run, bowed into the chain */}
          <path d="M374,104 Q348,215 368,318" className="dg-arm" />
          {/* upper tensioner holder and lower damper */}
          <R x={362} y={84} width={30} height={22} rx={3} className="dg-part dg-blue" />
          <R x={356} y={314} width={24} height={16} rx={3} className="dg-part dg-bronze" />
          {/* tensioner arm, under the crank sprocket to the front */}
          <path d="M368,328 Q352,384 310,382 Q262,380 236,352" className="dg-arm" />
          {/* push bar and springs, with the set bolt */}
          <line x1={236} y1={352} x2={176} y2={412} className="dg-plunger" />
          <path d="M226,362 l-6,-2 l2,8 l-8,-2 l2,8 l-8,-2 l2,8 l-8,-2" className="dg-spring" />
          <R x={156} y={360} width={40} height={10} rx={2} transform="rotate(45 176 365)" />
          <Arrow d="M190,398 L222,366" id={arrow} />

          <Leader x1={320} y1={62} x2={320} y2={50} />
          <Label x={320} y={46} anchor="middle" size="sm">cam sprocket</Label>
          <Leader x1={290} y1={220} x2={200} y2={220} />
          <Label x={194} y={224} anchor="end" size="sm">cam chain</Label>
          <Leader x1={264} y1={170} x2={200} y2={150} />
          <Label x={194} y={154} anchor="end" size="sm" weight="bold">cam chain guide</Label>
          <Leader x1={359} y1={210} x2={440} y2={210} />
          <Label x={446} y={214} size="sm" weight="bold">tensioner slipper</Label>
          <Leader x1={392} y1={94} x2={440} y2={94} />
          <Label x={446} y={98} size="sm">upper tensioner holder</Label>
          <Leader x1={380} y1={322} x2={440} y2={322} />
          <Label x={446} y={326} size="sm">lower damper</Label>
          <Leader x1={330} y1={381} x2={440} y2={392} />
          <Label x={446} y={396} size="sm">tensioner arm</Label>
          <Leader x1={196} y1={393} x2={110} y2={404} />
          <Label x={104} y={408} anchor="end" size="sm">push bar</Label>
          <Leader x1={164} y1={354} x2={110} y2={340} />
          <Label x={104} y={344} anchor="end" size="sm">set bolt</Label>
          <Label x={320} y={300} anchor="middle" size="sm" tone="muted">crank</Label>
        </>
      )}
    </Diagram>
  );
}

/** B9: Clutch parts in the order they go on, inside on the left. */
export function ClutchStack() {
  const y = 160;
  const stack = Array.from({ length: 15 }, (_, i) => i);
  return (
    <Diagram title="Clutch parts in the order they go on" width={680} height={340}>
      {() => (
        <>
          <line x1={20} y1={y} x2={660} y2={y} className="dg-axis" />
          <Label x={660} y={y - 8} anchor="end" size="sm" tone="muted">mainshaft</Label>
          {/* clutch outer: a cup, open to the right */}
          <P d={`M40,${y - 100} H96 V${y - 88} H56 V${y + 88} H96 V${y + 100} H40 z`} />
          {/* clutch plate A and its stop ring */}
          <R x={118} y={y - 70} width={6} height={140} rx={1} />
          <R x={130} y={y - 58} width={4} height={116} rx={1} className="dg-part dg-ring" />
          {/* clutch center */}
          <R x={152} y={y - 64} width={34} height={128} rx={4} className="dg-part dg-alu" />
          {/* eight friction discs and seven plates B, starting and ending with a disc */}
          {stack.map((i) => (
            <R
              key={i}
              x={212 + i * 9}
              y={y - (i % 2 === 0 ? 82 : 76)}
              width={5}
              height={i % 2 === 0 ? 164 : 152}
              rx={1}
              className={i % 2 === 0 ? 'dg-part dg-bronze' : 'dg-part'}
            />
          ))}
          {/* 25 mm snap ring */}
          <R x={372} y={y - 18} width={4} height={36} rx={1} className="dg-part dg-ring" />
          {/* lifter joint piece */}
          <R x={402} y={y - 10} width={16} height={20} rx={3} className="dg-part dg-blue" />
          {/* pressure plate */}
          <R x={444} y={y - 86} width={18} height={172} rx={3} />
          {/* springs */}
          {[y - 50, y + 50].map((sy) => (
            <path key={sy} d={`M486,${sy} l8,-10 l8,20 l8,-20 l8,20 l8,-20 l8,20 l8,-10`} className="dg-spring" />
          ))}

          <Leader x1={48} y1={y - 100} x2={48} y2={40} />
          <Label x={48} y={34} anchor="middle" size="sm" weight="bold">clutch outer</Label>
          <Leader x1={169} y1={y - 64} x2={169} y2={64} />
          <Label x={169} y={58} anchor="middle" size="sm" weight="bold">clutch center</Label>
          <Leader x1={275} y1={y - 82} x2={275} y2={40} />
          <Label x={275} y={34} anchor="middle" size="sm" weight="bold">eight friction discs</Label>
          <Leader x1={410} y1={y - 10} x2={410} y2={40} />
          <Label x={410} y={34} anchor="middle" size="sm">lifter joint piece</Label>
          <Leader x1={520} y1={y - 60} x2={540} y2={40} />
          <Label x={540} y={34} anchor="middle" size="sm">springs</Label>

          <Leader x1={121} y1={y + 70} x2={121} y2={268} />
          <Label x={121} y={282} anchor="middle" size="sm" weight="bold">clutch plate A</Label>
          <Label x={121} y={322} anchor="middle" size="sm" tone="muted">chamfered side facing out</Label>
          <Leader x1={132} y1={y + 58} x2={150} y2={290} />
          <Label x={160} y={302} size="sm">stop ring</Label>
          <Leader x1={275} y1={y + 76} x2={275} y2={268} />
          <Label x={275} y={282} anchor="middle" size="sm" weight="bold">seven plates B</Label>
          <Leader x1={374} y1={y + 18} x2={374} y2={290} />
          <Label x={374} y={302} anchor="middle" size="sm">25 mm snap ring</Label>
          <Leader x1={453} y1={y + 86} x2={480} y2={268} />
          <Label x={480} y={282} anchor="middle" size="sm" weight="bold">pressure plate</Label>
        </>
      )}
    </Diagram>
  );
}

/** B10: Primary drive gear and oil filter rotor, in the order they go on, and the cap's rib on an index mark. */
export function OilFilterRotor() {
  const y = 160;
  const face = { x: 640, y: 170, r: 62 };
  return (
    <Diagram title="Primary drive gear and oil filter rotor, in the order they go on" width={740} height={340}>
      {() => (
        <>
          <line x1={20} y1={y} x2={520} y2={y} className="dg-axis" />
          {/* crank end */}
          <R x={20} y={y - 14} width={70} height={28} rx={3} className="dg-part dg-shaft" />
          {/* primary drive gear, larger chamfer toward the crank (left) */}
          <P d={`M110,${y - 54} L120,${y - 64} H134 V${y + 64} H120 L110,${y + 54} z`} />
          <line x1={134} y1={y - 64} x2={134} y2={y + 64} className="dg-teeth" />
          {/* oil filter rotor: a cup open to the right */}
          <P d={`M176,${y - 80} H252 V${y - 70} H188 V${y + 70} H252 V${y + 80} H176 z`} className="dg-part dg-alu" />
          {/* lock washer */}
          <R x={298} y={y - 26} width={5} height={52} rx={1} />
          {/* lock nut, larger chamfer toward the filter (right) */}
          <P d={`M340,${y - 20} H354 L362,${y - 12} V${y + 12} L354,${y + 20} H340 z`} />
          {/* O-ring and cap */}
          <C cx={420} cy={y - 66} r={5} className="dg-part dg-ring" />
          <C cx={420} cy={y + 66} r={5} className="dg-part dg-ring" />
          <R x={424} y={y - 72} width={14} height={144} rx={3} className="dg-part dg-alu" />
          {/* 45 mm snap ring */}
          <R x={478} y={y - 78} width={4} height={156} rx={1} className="dg-part dg-ring" />

          <Leader x1={122} y1={y - 64} x2={122} y2={42} />
          <Label x={122} y={36} anchor="middle" size="sm" weight="bold">primary drive gear</Label>
          <Leader x1={214} y1={y - 80} x2={214} y2={62} />
          <Label x={214} y={56} anchor="middle" size="sm" weight="bold">oil filter rotor</Label>
          <Leader x1={351} y1={y - 20} x2={351} y2={42} />
          <Label x={351} y={36} anchor="middle" size="sm" weight="bold">lock nut</Label>
          <Label x={300} y={56} size="sm" tone="muted">larger chamfer toward the filter</Label>
          <Leader x1={480} y1={y - 78} x2={480} y2={42} />
          <Label x={480} y={36} anchor="middle" size="sm" weight="bold">45 mm snap ring</Label>

          <Label x={20} y={276} size="sm" tone="muted">right end of the crank</Label>
          <Label x={60} y={316} size="sm" tone="muted">larger chamfer toward the crank</Label>
          <Leader x1={300} y1={y + 26} x2={300} y2={262} />
          <Label x={300} y={276} anchor="middle" size="sm" weight="bold">16 mm lock washer</Label>
          <Label x={300} y={296} anchor="middle" size="sm" tone="muted">OUTSIDE facing out</Label>
          <Leader x1={431} y1={y + 72} x2={431} y2={262} />
          <Label x={431} y={276} anchor="middle" size="sm" weight="bold">oil filter cap</Label>
          <Leader x1={420} y1={y + 71} x2={420} y2={302} />
          <Label x={431} y={316} anchor="middle" size="sm">41 x 2 mm O-ring</Label>

          {/* face view: a rib of the cap on an index mark of the rotor */}
          <C cx={face.x} cy={face.y} r={face.r} className="dg-part dg-alu" />
          <C cx={face.x} cy={face.y} r={face.r - 14} />
          <R x={face.x - 6} y={face.y - face.r + 14} width={12} height={(face.r - 14) * 2} rx={3} className="dg-part dg-blue" />
          {[-1, 1].map((s) => (
            <line key={s} x1={face.x} y1={face.y + s * (face.r - 2)} x2={face.x} y2={face.y + s * (face.r - 12)} className="dg-punch" />
          ))}
          <Label x={face.x} y={40} anchor="middle" size="sm" weight="bold">lined up with an index mark</Label>
          <Leader x1={face.x + 6} y1={face.y + 20} x2={face.x + 56} y2={face.y + 96} />
          <Label x={face.x + 40} y={face.y + 112} size="sm">rib</Label>
          <Leader x1={face.x} y1={face.y - face.r + 6} x2={face.x - 56} y2={face.y - face.r - 20} />
          <Label x={face.x - 60} y={face.y - face.r - 24} anchor="end" size="sm">index mark</Label>
        </>
      )}
    </Diagram>
  );
}
