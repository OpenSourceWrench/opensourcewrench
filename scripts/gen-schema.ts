// Writes builds/build.schema.json from src/builds/schema.ts.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { FILES } from '../src/builds/schema';

export function jsonSchema(): object {
  const shape = Object.fromEntries(Object.entries(FILES).map(([name, f]) => [name, f.required ? f.schema : f.schema.optional()]));
  return JSON.parse(JSON.stringify(z.toJSONSchema(z.strictObject(shape), { io: 'input' })));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  writeFileSync('builds/build.schema.json', JSON.stringify(jsonSchema(), null, 2) + '\n');
  console.log('Wrote builds/build.schema.json');
}
