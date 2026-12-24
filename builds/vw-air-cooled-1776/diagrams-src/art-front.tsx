import { Base, view } from '../../../scripts/diagram-art';

/** The front of the crank, apart along the crank. x is along the crank, toward the pulley end. */
export const FRONT = { width: 740, height: 330 };
export const frontView = view({ yaw: -34, tilt: 16, scale: 1.06, x: 40, y: 118 });
/** Where each part's center is along the crank, in CRANK_FRONT_ORDER. */
export const FRONT_X = [120, 218, 306, 400, 478, 562, 652];

/** The keys are drawn over the art, not in it: they're too small to trust to a repaint. */
export const KEYS: [number, number, number][] = [[FRONT_X[1] + 36, 0, 17], [728, 0, 17]];

export function CrankFrontBase() {
  const { Round } = frontView;
  const [bearing3, gear, spacer, dist, snap, bearing4, slinger] = FRONT_X;
  const Shaft = ({ from, to }: { from: number; to: number }) => <Round from={from} to={to} r={15} />;
  return (
    <Base {...FRONT}>
      <Round from={-18} to={26} r={62} metal="iron" />
      <Shaft from={26} to={bearing3 - 20} />
      <Round from={bearing3 - 20} to={bearing3 + 20} r={42} bore={33} metal="aluminum" />
      <Shaft from={bearing3 - 19} to={gear - 17} />
      <Round from={gear - 17} to={gear + 17} r={60} teeth={25} tooth={7} bore={17} />
      <Shaft from={gear + 16} to={spacer - 11} />
      <Round from={spacer - 11} to={spacer + 11} r={27} bore={17} />
      <Shaft from={spacer + 10} to={dist - 17} />
      <Round from={dist - 17} to={dist + 17} r={41} teeth={14} tooth={6} bore={17} metal="bronze" />
      <Shaft from={dist + 16} to={snap - 3} />
      <Round from={snap - 3} to={snap + 3} r={25} bore={17} metal="black" />
      <Shaft from={snap + 2} to={bearing4 - 18} />
      <Round from={bearing4 - 18} to={bearing4 + 18} r={31} bore={20} metal="aluminum" />
      <Shaft from={bearing4 + 17} to={slinger - 3} />
      <Round from={slinger - 3} to={slinger + 3} r={66} bore={17} />
      <Shaft from={slinger + 2} to={780} />
    </Base>
  );
}
