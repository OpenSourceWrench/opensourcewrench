import type { FC } from 'react';
import { CamChainParts, ClutchStack, CrankBearings, OilFilterRotor } from './bottom';
import { CamSprocketMarks, HeadNutOrder, PistonRings, PointsPlate, SlipperHeight, TimingMarks, ValveClearance } from './top';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'crank-bearings': CrankBearings,
  'cam-chain-parts': CamChainParts,
  'clutch-stack': ClutchStack,
  'oil-filter-rotor': OilFilterRotor,
  'piston-rings': PistonRings,
  'head-nut-order': HeadNutOrder,
  'slipper-height': SlipperHeight,
  'timing-marks': TimingMarks,
  'cam-sprocket-marks': CamSprocketMarks,
  'valve-clearance': ValveClearance,
  'points-plate': PointsPlate,
};
