import type { FC } from 'react';
import { PumpChecksBase, RegulatorBase } from './art-oil';
import { LowOilPressure, OilPath, OilPumpChecks, OilRegulator } from './oil';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'oil-path': OilPath,
  'low-oil-pressure': LowOilPressure,
  'oil-pump-checks': OilPumpChecks,
  'oil-regulator': OilRegulator,
};

/** Base drawings for the diagrams with art, by asset ID. They have no words. */
export const bases: Record<string, FC> = {
  'oil-pump-checks': PumpChecksBase,
  'oil-regulator': RegulatorBase,
};
