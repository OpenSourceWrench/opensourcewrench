// npm run check:builds
import { checkBuild, formatProblem } from '../src/builds/check';
import { buildFolders, readBuild, readStub, stubFolders } from '../src/builds/load';

const folders = buildFolders();
const stubs = stubFolders();
const problems = [...folders.map(readBuild).flatMap(checkBuild), ...stubs.flatMap((d) => readStub(d).problems)];
for (const p of problems) console.error(formatProblem(p));
if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'} found.`);
  process.exit(1);
}
console.log(`Builds OK: ${folders.length}. Stubs OK: ${stubs.length}`);
