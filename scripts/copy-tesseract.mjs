// Copies the OCR engine (worker, WebAssembly core, English data) from node_modules into public/tesseract/,
// so on-device scanning loads everything from our own origin: it works offline, and no third-party
// CDN can serve code to a document vault. The output is git-ignored; this runs before dev and build.
import { cpSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));
const out = 'public/tesseract';

const jsDir = pkgDir('tesseract.js');
const coreDir = pkgDir('tesseract.js-core');
const langDir = join(pkgDir('@tesseract.js-data/eng'), '4.0.0_best_int');

mkdirSync(join(out, 'core'), { recursive: true });
mkdirSync(join(out, 'lang'), { recursive: true });
cpSync(join(jsDir, 'dist/worker.min.js'), join(out, 'worker.min.js'));
// the three LSTM builds; the engine picks the fastest one the browser supports
for (const f of readdirSync(coreDir).filter((n) => /^tesseract-core(-simd|-relaxedsimd)?-lstm\.wasm\.js$/.test(n))) {
  cpSync(join(coreDir, f), join(out, 'core', f));
}
cpSync(join(langDir, 'eng.traineddata.gz'), join(out, 'lang/eng.traineddata.gz'));

if (!existsSync(join(out, 'lang/eng.traineddata.gz'))) throw new Error('OCR language data was not copied');
console.log('OCR assets copied to', out);
