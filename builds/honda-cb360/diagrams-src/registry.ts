import type { FC } from 'react';
import { CamChainBase, ClutchBase, CrankBearingsBase, OilFilterBase } from './art-bottom';
import { CamSprocketBase, PistonRingsBase, PointsPlateBase, SlipperHeightBase, TimingMarksBase, ValveClearanceBase } from './art-top';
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

/** Base drawings for the diagrams with art, by asset ID. They have no words. */
export const bases: Record<string, FC> = {
  'crank-bearings': CrankBearingsBase,
  'cam-chain-parts': CamChainBase,
  'clutch-stack': ClutchBase,
  'oil-filter-rotor': OilFilterBase,
  'piston-rings': PistonRingsBase,
  'slipper-height': SlipperHeightBase,
  'timing-marks': TimingMarksBase,
  'cam-sprocket-marks': CamSprocketBase,
  'valve-clearance': ValveClearanceBase,
  'points-plate': PointsPlateBase,
};
