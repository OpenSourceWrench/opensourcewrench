import { fill, MetalDefs } from '../../../scripts/diagram-art';
import {
  BEARINGS, CAM, CAM_SPROCKET_X, CHAIN, chainView, CLUTCH, CLUTCH_X, ClutchDiscs, clutchView, cp, CRANK, CRANK_SPROCKET, CrankLeftEnd, crankView, DISCS, FILTER, FILTER_X, filterView, LockNut, PushBar, ROD_TOP, RODS,
} from './art-bottom';
import { Arrow, Art, Diagram, Label, Leader } from './kit';

const points = (ps: [number, number][]) => ps.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

/** B1: The crank's four bearings, with the cam chain sprocket between the two needle bearings. */
export function CrankBearings() {
  const { at, Round } = crankView;
  const top = 40;
  const row = 350;
  const ends = [at(12, 0, -9), at(762, 0, -14)];
  const rods = RODS.map((r) => at(r.x + 7, 0, ROD_TOP + 8));
  const [sx, sy] = at(CAM_SPROCKET_X, 0, 32);
  const [dx, dy] = at(BEARINGS[3].x, 0, BEARINGS[3].r + 10);
  return (
    <Diagram title="Crank bearings and cam chain sprocket" width={CRANK.width} height={436}>
      {() => (
        <>
          <MetalDefs />
          <g transform={`translate(0 ${top})`}>
            <Art id="crank-bearings" {...CRANK} />
            <CrankLeftEnd />
            {/* the dowels are drawn over the art: they're too small to trust to a repaint */}
            {BEARINGS.map((b) => <Round key={b.x} axis="z" center={[b.x, 0, b.r]} from={-2} to={10} r={5} metal="blue" />)}
          </g>

          <Leader x1={rods[0][0] + 10} y1={rods[0][1] + top + 4} x2={346} y2={32} />
          <Leader x1={rods[1][0] - 12} y1={rods[1][1] + top + 4} x2={390} y2={32} />
          <Label x={368} y={34} anchor="middle" size="sm">rods</Label>
          <Leader x1={sx} y1={sy + top} x2={sx} y2={104} />
          <Label x={sx} y={96} anchor="middle" size="sm" weight="bold">cam chain sprocket</Label>
          <Leader x1={dx} y1={dy + top} x2={dx} y2={132} />
          <Label x={dx} y={124} anchor="middle" size="sm">dowel</Label>

          {BEARINGS.map((b) => {
            const [x, y] = at(b.x, 0, -b.r);
            return (
              <g key={b.x}>
                <Leader x1={x} y1={y + top - 5} x2={x} y2={row - 14} />
                <Label x={x} y={row} anchor="middle" size="sm" weight="bold">{b.kind === 'ball' ? 'ball bearing' : 'needle bearing'}</Label>
              </g>
            );
          })}

          <Leader x1={ends[0][0]} y1={ends[0][1] + top} x2={ends[0][0]} y2={372} />
          <Label x={14} y={386} size="sm" tone="muted">left end of the crank</Label>
          <Label x={14} y={402} size="sm" tone="muted">AC generator rotor</Label>
          <Leader x1={ends[1][0]} y1={ends[1][1] + top} x2={ends[1][0]} y2={372} />
          <Label x={746} y={386} anchor="end" size="sm" tone="muted">right end of the crank</Label>
          <Label x={746} y={402} anchor="end" size="sm" tone="muted">primary drive gear</Label>
        </>
      )}
    </Diagram>
  );
}

/** B4, D1, D6: The cam chain and tensioner parts, seen from the right side, front on the left. */
export function CamChainParts() {
  const p = (x: number, y: number) => chainView.at(...cp(x, y, -6));
  const L = ({ from, to, side = 'start', bold, children }: { from: [number, number]; to: [number, number]; side?: 'start' | 'end'; bold?: boolean; children: string }) => {
    const [x, y] = p(...from);
    return (
      <>
        <Leader x1={x} y1={y} x2={to[0]} y2={to[1]} />
        <Label x={to[0] + (side === 'start' ? 6 : -6)} y={to[1] + 4} anchor={side} size="sm" weight={bold ? 'bold' : undefined}>{children}</Label>
      </>
    );
  };
  // The chain, on the pitch line of both sprockets.
  const half = (c: { x: number; y: number }, r: number, from: number, to: number) =>
    Array.from({ length: 25 }, (_x, i) => { const a = ((from + ((to - from) * i) / 24) * Math.PI) / 180; return p(c.x + r * Math.cos(a), c.y - r * Math.sin(a)); });
  const chain = points([...half(CAM, CAM.r - 2, 176, 4), ...half(CRANK_SPROCKET, CRANK_SPROCKET.r - 2, 4, -184)]);
  // The spring, wound along the push bar.
  const [ax, ay, bx, by] = [226, 361, 194, 393];
  const spring = points(Array.from({ length: 13 }, (_x, i) => { const t = i / 12; const s = (i % 2 ? 1 : -1) * 8; return p(ax + (bx - ax) * t + s, ay + (by - ay) * t + s); }));
  const [a0, a1] = [p(200, 412), p(232, 380)];
  return (
    <Diagram title="Cam chain, chain guide, and tensioner parts, seen from the right side" height={440}>
      {({ arrow }) => (
        <>
          <MetalDefs />
          <Art id="cam-chain-parts" {...CHAIN} />
          <PushBar />
          <Label x={30} y={30} weight="bold">front</Label>
          <Label x={610} y={30} anchor="end" weight="bold">back</Label>
          <Label x={320} y={30} anchor="middle" size="sm" tone="muted">seen from the right side</Label>
          {/* the chain and the spring are drawn over the art, so every link stays the same */}
          <polygon points={chain} fill="none" stroke="#1d2327" strokeWidth={8} strokeLinejoin="round" />
          <polygon points={chain} fill="none" stroke="#c3c9cf" strokeWidth={5} strokeLinejoin="round" />
          <polygon points={chain} fill="none" stroke="#1d2327" strokeWidth={4.4} strokeLinecap="round" strokeDasharray="0.1 7.6" />
          <polyline points={spring} fill="none" stroke="#1d2327" strokeWidth={4.4} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={spring} fill="none" stroke="#c3c9cf" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
          <Arrow d={`M${a0.map((v) => v.toFixed(1)).join(',')} L${a1.map((v) => v.toFixed(1)).join(',')}`} id={arrow} />

          <L from={[320, 74]} to={[440, 56]}>cam sprocket</L>
          <L from={[281, 122]} to={[200, 112]} side="end">cam chain</L>
          <L from={[269, 214]} to={[200, 214]} side="end" bold>cam chain guide</L>
          <L from={[358, 210]} to={[440, 210]} bold>tensioner slipper</L>
          <L from={[396, 94]} to={[440, 94]}>upper tensioner holder</L>
          <L from={[380, 322]} to={[440, 322]}>lower damper</L>
          <L from={[338, 380]} to={[440, 392]}>tensioner arm</L>
          <L from={[182, 405]} to={[110, 412]} side="end">push bar</L>
          <L from={[162, 352]} to={[110, 340]} side="end">set bolt</L>
          <Label x={p(320, 290)[0]} y={p(320, 290)[1]} anchor="middle" size="sm" tone="muted">crank</Label>
        </>
      )}
    </Diagram>
  );
}

/** B9: Clutch parts in the order they go on, inside on the left. */
export function ClutchStack() {
  const { at } = clutchView;
  const top = 46;
  const c = CLUTCH_X;
  const q = (x: number, z: number) => { const [px, py] = at(x, 0, z); return { x: px, y: py + top }; };
  const above = (x: number, z: number, to = 32) => { const e = q(x, z); return <Leader x1={e.x} y1={e.y} x2={e.x} y2={to} />; };
  // One tick for each friction disc above the stack, and one for each plate B below it.
  const discs = DISCS.filter((d) => d.friction).map((d) => q(d.x + 3.5, d.r));
  const plates = DISCS.filter((d) => !d.friction).map((d) => q(d.x + 2.5, -d.r));
  const rack = (es: { x: number; y: number }[], off: number) => (
    <g className="dg-leader">
      {es.map((e) => <line key={e.x} x1={e.x} y1={e.y} x2={e.x} y2={e.y + off} />)}
      <line x1={es[0].x} y1={es[0].y + off} x2={es[es.length - 1].x} y2={es[es.length - 1].y + off} />
    </g>
  );
  const mid = (es: { x: number; y: number }[]) => ({ x: (es[0].x + es[es.length - 1].x) / 2, y: (es[0].y + es[es.length - 1].y) / 2 });
  const [d, b] = [mid(discs), mid(plates)];
  const axis = (from: number, to: number) => { const [s, e] = [q(from, 0), q(to, 0)]; return <line x1={s.x} y1={s.y} x2={e.x} y2={e.y} className="dg-axis" />; };
  const [a, s, n, pr, sp] = [q(c.plateA, -73), q(c.stop, -54), q(c.snap, -19), q(c.pressure, -84), q(c.springs + 26, 58)];
  return (
    <Diagram title="Clutch parts in the order they go on" width={CLUTCH.width} height={360}>
      {() => (
        <>
          <MetalDefs />
          <g transform={`translate(0 ${top})`}>
            <Art id="clutch-stack" {...CLUTCH} />
            {/* the discs and plates are drawn over the art, so there are always eight and seven */}
            <ClutchDiscs />
          </g>
          {axis(c.snap + 6, c.lifter - 10)}
          {axis(c.lifter + 12, c.pressure - 34)}
          {axis(c.pressure + 10, 758)}

          {above(c.outer, 96)}
          <Label x={q(c.outer, 0).x} y={26} anchor="middle" size="sm" weight="bold">clutch outer</Label>
          {above(c.center, 56)}
          <Label x={q(c.center, 0).x} y={26} anchor="middle" size="sm" weight="bold">clutch center</Label>
          {rack(discs, -20)}
          <line x1={d.x} y1={d.y - 20} x2={d.x} y2={32} stroke="#565e64" />
          <Label x={d.x} y={26} anchor="middle" size="sm" weight="bold">eight friction discs</Label>
          {above(c.lifter, 11)}
          <Label x={q(c.lifter, 0).x} y={26} anchor="middle" size="sm">lifter joint piece</Label>
          <Leader x1={sp.x} y1={sp.y} x2={sp.x} y2={32} />
          <Label x={sp.x} y={26} anchor="middle" size="sm">springs</Label>
          <Label x={752} y={q(740, 0).y + 18} anchor="end" size="sm" tone="muted">mainshaft</Label>

          <Leader x1={a.x} y1={a.y} x2={118} y2={294} />
          <Label x={96} y={308} anchor="middle" size="sm" weight="bold">clutch plate A</Label>
          <Label x={96} y={324} anchor="middle" size="sm" tone="muted">chamfered side facing out</Label>
          <Leader x1={s.x} y1={s.y} x2={196} y2={294} />
          <Label x={186} y={308} size="sm">stop ring</Label>
          {rack(plates, 22)}
          <line x1={b.x} y1={b.y + 22} x2={b.x} y2={314} stroke="#565e64" />
          <Label x={b.x} y={328} anchor="middle" size="sm" weight="bold">seven plates B</Label>
          <Leader x1={n.x} y1={n.y} x2={n.x + 8} y2={314} />
          <Label x={n.x + 8} y={328} anchor="middle" size="sm">25 mm snap ring</Label>
          <Leader x1={pr.x} y1={pr.y} x2={pr.x + 20} y2={314} />
          <Label x={pr.x + 32} y={328} anchor="middle" size="sm" weight="bold">pressure plate</Label>
        </>
      )}
    </Diagram>
  );
}

/** B10: Primary drive gear and oil filter rotor, in the order they go on, and the cap's rib on an index mark. */
export function OilFilterRotor() {
  const { at, Box } = filterView;
  const top = 56;
  const x = FILTER_X;
  const q = (px: number, z: number, y = 0): [number, number] => { const [u, v] = at(px, y, z); return [u, v + top]; };
  const face = { x: 170, y: 408, r: 62 };
  const Up = ({ px, z, to = 30 }: { px: number; z: number; to?: number }) => { const [u, v] = q(px, z); return <Leader x1={u} y1={v} x2={u} y2={to} />; };
  const [shaft, chamfer, washer, nut, oring, cap, snap] = [q(8, -14), q(x.gear - 11, -58), q(x.washer + 2, -22), q(x.nut + 10, 22), q(x.oring, -65), q(x.cap + 8, -62), q(x.snap, 73)];
  return (
    <Diagram title="Primary drive gear and oil filter rotor, in the order they go on" width={FILTER.width} height={490}>
      {() => (
        <>
          <MetalDefs />
          <g transform={`translate(0 ${top})`}>
            <Art id="oil-filter-rotor" {...FILTER} />
            <LockNut />
            {/* the cap's rib and the rotor's index marks, as in the face view */}
            <Box center={[x.cap + 11, 0, 0]} size={[6, 13, 124]} metal="blue" />
            {[-1, 1].map((s) => { const [a, b] = [at(x.rotor + 40, 0, s * 72), at(x.rotor + 40, 0, s * 79)]; return <line key={s} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="dg-punch" />; })}
          </g>

          <Up px={x.gear} z={62} />
          <Label x={q(x.gear, 0)[0]} y={24} anchor="middle" size="sm" weight="bold">primary drive gear</Label>
          <Up px={x.rotor} z={78} />
          <Label x={q(x.rotor, 0)[0]} y={24} anchor="middle" size="sm" weight="bold">oil filter rotor</Label>
          <Leader x1={nut[0]} y1={nut[1]} x2={nut[0]} y2={48} />
          <Label x={nut[0]} y={24} anchor="middle" size="sm" weight="bold">lock nut</Label>
          <Label x={nut[0]} y={40} anchor="middle" size="sm" tone="muted">larger chamfer toward the filter</Label>
          <Leader x1={snap[0]} y1={snap[1]} x2={snap[0]} y2={30} />
          <Label x={snap[0]} y={24} anchor="middle" size="sm" weight="bold">45 mm snap ring</Label>

          <Leader x1={chamfer[0]} y1={chamfer[1]} x2={chamfer[0]} y2={278} />
          <Label x={50} y={292} size="sm" tone="muted">larger chamfer toward the crank</Label>
          <Leader x1={shaft[0]} y1={shaft[1]} x2={shaft[0]} y2={302} />
          <Label x={14} y={316} size="sm" tone="muted">right end of the crank</Label>
          <Leader x1={washer[0]} y1={washer[1]} x2={washer[0]} y2={254} />
          <Label x={washer[0]} y={268} anchor="middle" size="sm" weight="bold">16 mm lock washer</Label>
          <Label x={washer[0]} y={284} anchor="middle" size="sm" tone="muted">OUTSIDE facing out</Label>
          <Leader x1={oring[0]} y1={oring[1]} x2={oring[0]} y2={318} />
          <Label x={oring[0]} y={332} anchor="middle" size="sm">41 x 2 mm O-ring</Label>
          <Leader x1={cap[0]} y1={cap[1]} x2={cap[0] + 52} y2={318} />
          <Label x={cap[0] + 64} y={332} anchor="middle" size="sm" weight="bold">oil filter cap</Label>

          {/* face view: a rib of the cap on an index mark of the rotor */}
          <circle cx={face.x} cy={face.y} r={face.r} fill={fill('aluminum', 'side')} stroke="#1d2327" strokeWidth={1.6} />
          <circle cx={face.x} cy={face.y} r={face.r - 13} fill={fill('aluminum', 'flat')} stroke="#1d2327" strokeWidth={1.6} />
          <rect x={face.x - 6} y={face.y - face.r + 14} width={12} height={(face.r - 14) * 2} rx={2} fill={fill('blue', 'flat')} stroke="#1d2327" strokeWidth={1.4} />
          {[-1, 1].map((s) => (
            <line key={s} x1={face.x} y1={face.y + s * (face.r - 2)} x2={face.x} y2={face.y + s * (face.r - 11)} className="dg-punch" />
          ))}
          <Label x={264} y={378} size="sm" weight="bold">lined up with an index mark</Label>
          <Leader x1={face.x} y1={face.y - face.r + 6} x2={258} y2={399} />
          <Label x={264} y={403} size="sm">index mark</Label>
          <Leader x1={face.x + 4} y1={face.y + 16} x2={258} y2={424} />
          <Label x={264} y={428} size="sm">rib</Label>
        </>
      )}
    </Diagram>
  );
}
