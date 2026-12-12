import type { FC } from 'react';
import { LowOilPressure, OilPath, OilPumpChecks, OilRegulator } from './oil';

/** Every diagram, by asset ID, in number order. */
export const diagrams: Record<string, FC> = {
  'oil-path': OilPath,
  'low-oil-pressure': LowOilPressure,
  'oil-pump-checks': OilPumpChecks,
  'oil-regulator': OilRegulator,
};
