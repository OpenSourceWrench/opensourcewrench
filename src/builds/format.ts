// Quantities as the reader sees them.
import type { Quantity, Torque } from './schema';

type TorqueUnit = 'ft-lb' | 'Nm';

const withUnit = (n: string, unit: string) => (unit === 'in' ? `${n}"` : `${n} ${unit}`);

export function formatRange(range: readonly [string, string], unit: string) {
  return withUnit(`${range[0]} to ${range[1]}`, unit);
}

export function formatQuantity(q: Quantity): string {
  if ('text' in q) return q.text;
  if ('value' in q) return (q.about ? 'about ' : '') + withUnit(q.value, q.unit);
  return formatRange(q.range, q.unit);
}

const unitOf = (t: Torque, unit: TorqueUnit) => (t.final && 'unit' in t.final ? t.final.unit : unit);

/** A torque's final value, or where it comes from when it depends on the reader's parts. */
export const formatFinal = (t: Torque): string => (t.final ? formatQuantity(t.final) : 'from your parts');

export function formatStages(t: Torque, unit: TorqueUnit): string {
  const stages = t.stages ?? [];
  const values = stages.flatMap((s) => ('value' in s ? [s.value] : []));
  const angles = stages.flatMap((s) => ('angle' in s ? [`${s.angle}°`] : []));
  return [...(values.length ? [withUnit(values.join(', '), unitOf(t, unit))] : []), ...angles].join(', then ');
}

export function formatStage(t: Torque, n: number, unit: TorqueUnit): string | undefined {
  const s = t.stages?.[n - 1];
  if (!s) return undefined;
  return 'value' in s ? withUnit(s.value, unitOf(t, unit)) : `${s.angle}°`;
}
