import type { FC } from 'react';
import { CamBearingTangsBase, CaseBottomReliefBase, CaseTopLeftBase, DistDriveBase, FlywheelEndPlayBase, OilPumpExplodedBase } from './art-case';
import { AlternatorFanStackBase, AlternatorStandStackBase, BeltShimsBase } from './art-cooling';
import { CamTimingBase, CrankExplodedBase, CrankLabeledBase, RodClearanceBase, RodOrientationBase } from './art-crank';
import { CrankFrontBase } from './art-front';
import { CrankKeyTdcBase, DeckDepthBase, DeflectorTinBase, HeadDeflectorBase, PistonRingsBase, RockerGeometryBase, RockerWitnessBase } from './art-top';
import { SealantMap, TinOrder } from './overview';
import { CrankExploded, CrankFront, CrankLabeled, RodOrientation } from './phaseA';
import { CrankKeyTdc, HeadDeflector, RockerGeometry } from './geometry';
import { AlternatorFanStack, AlternatorStandStack, BeltShims, OilDeflectorPlate } from './phaseFI';
import { CamBearingTangs, CamTiming, CaseBottomRelief, CaseNutSequence, CaseTopLeft, RodClearance } from './phaseB';
import { ChargingStartingWiring, DeckDepth, DeflectorTin, DistDrive, FiringOrder, FlywheelEndPlay, HeadNutPattern, IgnitionWiring, InstallOrder, OilPumpExploded, PistonRings, RockerWitness, ValveOrder } from './phaseCD';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'crank-exploded': CrankExploded,
  'crank-labeled': CrankLabeled,
  'crank-front': CrankFront,
  'rod-orientation': RodOrientation,
  'case-bottom-relief': CaseBottomRelief,
  'case-top-left': CaseTopLeft,
  'rod-clearance': RodClearance,
  'cam-timing': CamTiming,
  'case-nut-sequence': CaseNutSequence,
  'oil-pump-exploded': OilPumpExploded,
  'flywheel-end-play': FlywheelEndPlay,
  'piston-rings': PistonRings,
  'deck-depth': DeckDepth,
  'install-order': InstallOrder,
  'deflector-tin': DeflectorTin,
  'head-nut-pattern': HeadNutPattern,
  'rocker-witness': RockerWitness,
  'valve-order': ValveOrder,
  'tin-order': TinOrder,
  'sealant-map': SealantMap,
  'dist-drive': DistDrive,
  'ignition-wiring': IgnitionWiring,
  'charging-starting-wiring': ChargingStartingWiring,
  'firing-order': FiringOrder,
  'alternator-stand-stack': AlternatorStandStack,
  'alternator-fan-stack': AlternatorFanStack,
  'belt-shims': BeltShims,
  'rocker-geometry': RockerGeometry,
  'cam-bearing-tangs': CamBearingTangs,
  'crank-key-tdc': CrankKeyTdc,
  'head-deflector': HeadDeflector,
  'oil-deflector-plate': OilDeflectorPlate,
};

/** Base drawings for the diagrams with art, by asset ID. They have no words. */
export const bases: Record<string, FC> = {
  'crank-exploded': CrankExplodedBase,
  'crank-labeled': CrankLabeledBase,
  'crank-front': CrankFrontBase,
  'rod-orientation': RodOrientationBase,
  'rod-clearance': RodClearanceBase,
  'case-bottom-relief': CaseBottomReliefBase,
  'case-top-left': CaseTopLeftBase,
  'cam-timing': CamTimingBase,
  'oil-pump-exploded': OilPumpExplodedBase,
  'flywheel-end-play': FlywheelEndPlayBase,
  'piston-rings': PistonRingsBase,
  'deck-depth': DeckDepthBase,
  'deflector-tin': DeflectorTinBase,
  'rocker-witness': RockerWitnessBase,
  'dist-drive': DistDriveBase,
  'alternator-stand-stack': AlternatorStandStackBase,
  'alternator-fan-stack': AlternatorFanStackBase,
  'belt-shims': BeltShimsBase,
  'rocker-geometry': RockerGeometryBase,
  'cam-bearing-tangs': CamBearingTangsBase,
  'crank-key-tdc': CrankKeyTdcBase,
  'head-deflector': HeadDeflectorBase,
};
