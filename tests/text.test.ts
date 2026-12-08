import { expect, it } from 'vitest';
import { parseText } from '../src/builds/text';

const text = (t: string) => ({ type: 'text', text: t });

it.each([
  ['Torque to {T1}.', [text('Torque to '), { type: 'ref', id: 'T1' }, text('.')]],
  ['{T1.stages}', [{ type: 'ref', id: 'T1', part: 'stages' }]],
  ['{T8.stage1}', [{ type: 'ref', id: 'T8', part: { stage: 1 } }]],
  ['{D5}', [{ type: 'ref', id: 'D5' }]],
  ['{src:manual|p.16}', [{ type: 'src', id: 'manual', at: 'p.16' }]],
  ['{src:manual}', [{ type: 'src', id: 'manual' }]],
  ['{confirm:check the kit sheet}', [{ type: 'confirm', text: 'check the kit sheet' }]],
  ['{diagram:cam-timing}', [{ type: 'diagram', id: 'cam-timing' }]],
  ['M8 bolt on a T4 engine', [text('M8 bolt on a T4 engine')]],
  ['STOP. Do not stop.', [{ type: 'stop' }, text('. Do not stop.')]],
  ['see https://example.com/a.', [text('see '), { type: 'url', href: 'https://example.com/a' }, text('.')]],
])('%s', (input, tokens) => expect(parseText(input)).toEqual(tokens));

it.each(['{T1', 'T1}', '{torque1}', '{M9.stages}', '{}', '{T1.stage0}', '{confirm:}'])('%s is bad', (input) =>
  expect(parseText(input).some((t) => t.type === 'bad')).toBe(true));
