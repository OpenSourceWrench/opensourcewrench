import type { FC } from 'react';
import { EngineLayoutBase, HeadBoltsBase, MainCapsBase, TimingMarksBase, ValveRowBase } from './art';
import { EngineLayout, HeadBolts, MainCaps, TimingMarks, ValveAdjust } from './c240';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'engine-layout': EngineLayout,
  'main-caps': MainCaps,
  'head-bolts': HeadBolts,
  'timing-marks': TimingMarks,
  'valve-adjust': ValveAdjust,
};

/** Base drawings for the diagrams with art, by asset ID. They have no words. */
export const bases: Record<string, FC> = {
  'engine-layout': EngineLayoutBase,
  'main-caps': MainCapsBase,
  'head-bolts': HeadBoltsBase,
  'timing-marks': TimingMarksBase,
  'valve-adjust': ValveRowBase,
};
