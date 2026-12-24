import { Arrow, C, Diagram, Label, Num, R, Tag } from './kit';
import { useMetal } from './solids';

/** Illustration list: Tin installation order (C5, then category F). */
export function TinOrder() {
  const steps = [
    { id: 'C5', lines: ['Cylinder deflectors', 'or cool tins'] },
    { id: 'F1', lines: ['Small head deflector tins'] },
    { id: 'F2', lines: ['dual-port cylinder shrouds (8990)', 'heater channel tins'] },
    { id: 'F3', lines: ['Breast plate', 'Lower air deflector tin'] },
    { id: 'F4', lines: ['Fan shroud'] },
  ];
  return (
    <Diagram title="Tin installation order" width={720} height={330}>
      {({ arrow }) => (
        <>
          {steps.map((s, i) => {
            const y = 30 + i * 52;
            return (
              <g key={s.id}>
                <Num x={40} y={y + 14} n={String(i + 1)} />
                <R x={66} y={y} width={60} height={30} rx={4} className="dg-part dg-idtag" />
                <Label x={96} y={y + 20} anchor="middle" weight="bold" tone="inverse">
                  {s.id}
                </Label>
                <Label x={140} y={y + 13} size="sm" lines={s.lines} />
                {i < steps.length - 1 && <Arrow d={`M40,${y + 28} v20`} id={arrow} />}
              </g>
            );
          })}
          <R x={430} y={24} width={262} height={92} rx={6} className="dg-part dg-callout" />
          <Tag x={446} y={54} kind="stop" text="STOP" />
          <Label x={446} y={82} weight="bold" lines={['install before', 'pushrod tubes']} />
        </>
      )}
    </Diagram>
  );
}

/** Sealant map overlay on the case halves and cylinder base. */
export function SealantMap() {
  const m = useMetal();
  const studs: [number, number][] = [
    [120, 110], [190, 110], [260, 110], [120, 190], [190, 190], [260, 190],
  ];
  return (
    <Diagram title="Sealant map overlay on the case halves and cylinder base" width={760} height={420}>
      {() => (
        <>
          <m.Defs of={['aluminum-flat', 'steel-round', 'blue-round']} />
          {/* case halves, opened */}
          <R x={60} y={60} width={250} height={180} rx={22} style={m.fill('aluminum-flat')} />
          <R x={300} y={60} width={14} height={180} rx={2} className="dg-sealant" />
          <R x={340} y={60} width={14} height={180} rx={2} className="dg-sealant" />
          <R x={354} y={60} width={110} height={180} rx={22} style={m.fill('aluminum-flat')} />
          <Label x={185} y={46} anchor="middle" size="sm" tone="muted">case halves</Label>
          {studs.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={12} className="dg-sealant-ring" />
              <circle cx={x} cy={y} r={5} className="dg-stud" />
            </g>
          ))}
          <C cx={86} cy={150} r={14} className="dg-part dg-sealant-fill" />
          <Label x={327} y={262} anchor="middle" size="sm" weight="bold">Case half mating surfaces</Label>
          <Label x={327} y={278} anchor="middle" size="sm" tone="muted">Keep out of bearing bores</Label>
          <Label x={60} y={300} size="sm" weight="bold">Case stud threads</Label>
          <Label x={60} y={316} size="sm" tone="muted">under every case nut washer</Label>
          <Label x={60} y={340} size="sm" weight="bold">Cam plug</Label>

          {/* cylinder base, shim, pushrod tube, head */}
          <R x={540} y={40} width={140} height={34} rx={4} style={m.fill('aluminum-flat')} />
          <Label x={610} y={30} anchor="middle" size="sm" tone="muted">head</Label>
          <line x1={540} y1={78} x2={680} y2={78} className="dg-none-line" />
          <Label x={690} y={82} size="sm" weight="bold">None</Label>
          <Label x={540} y={100} size="sm" tone="muted">Cylinder to head</Label>
          <R x={560} y={110} width={100} height={150} rx={4} style={m.fill('steel-round')} />
          <R x={548} y={262} width={124} height={12} rx={2} className="dg-silicone" />
          <Label x={540} y={292} size="sm" weight="bold">Cylinder base and base shims</Label>
          <R x={700} y={120} width={14} height={140} rx={6} style={m.fill('blue-round')} />
          <R x={697} y={114} width={20} height={10} rx={3} className="dg-sealant" />
          <R x={697} y={256} width={20} height={10} rx={3} className="dg-sealant" />
          <Label x={540} y={316} size="sm" weight="bold">Pushrod tube seals</Label>

          {/* legend */}
          <R x={60} y={372} width={22} height={14} rx={2} className="dg-sealant" />
          <Label x={90} y={384} size="sm">Aviation sealant</Label>
          <R x={230} y={372} width={22} height={14} rx={2} className="dg-silicone" />
          <Label x={260} y={384} size="sm">Silicone</Label>
          <line x1={350} y1={379} x2={376} y2={379} className="dg-none-line" />
          <Label x={384} y={384} size="sm">Metal to metal.</Label>
        </>
      )}
    </Diagram>
  );
}
