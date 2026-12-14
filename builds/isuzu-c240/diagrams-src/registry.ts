import type { FC } from 'react';
import { EngineLayout, HeadBolts, MainCaps, TimingMarks, ValveAdjust } from './c240';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'engine-layout': EngineLayout,
  'main-caps': MainCaps,
  'head-bolts': HeadBolts,
  'timing-marks': TimingMarks,
  'valve-adjust': ValveAdjust,
};
