'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));

const CEILING = 704000;
const CI_LIMIT = 690 * 1024;

const emptyExpr = cdp.buildInjectExpression({});
const defaultExpr = cdp.buildInjectExpression(cdp.DEFAULT_CONFIG);
const emptyBytes = Buffer.byteLength(emptyExpr, 'utf8');
const defaultBytes = Buffer.byteLength(defaultExpr, 'utf8');
const headroom = CEILING - defaultBytes;

console.log(
  `Channel 1: empty=${emptyBytes} B | default=${defaultBytes} B | headroom=${headroom} B (limit ${CEILING.toLocaleString('en-US')} B / 690 KiB=${CI_LIMIT})`
);

if (emptyBytes > CEILING || defaultBytes > CEILING) {
  console.error(`FAIL: Channel 1 exceeded ${CEILING} B budget.`);
  process.exit(1);
}

const SUITES = [
  'test/cosmic-theme.test.mjs',
  'test/ripple-core.test.mjs',
  'test/bundle.test.mjs',
  'test/auto-update.test.mjs',
  'test/host-i18n.test.mjs',
  'test/model-selector-resilience.test.mjs',
  'test/omni-client.test.mjs',
  'test/perf-optimizations.test.mjs',
  'test/security-fe-slim.test.mjs',
  'test/v107-select-dark-contrast.test.mjs',
];

const res = spawnSync(process.execPath, ['--test', ...SUITES], {
  cwd: ROOT,
  encoding: 'utf8',
});

const combined = [res.stdout || '', res.stderr || ''].join('\n');
if (res.status === 0) {
  const summaryLines = combined
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => /^(?:ℹ\s+|#\s+)?(?:tests|suites|pass|fail|cancelled|skipped|todo|duration_ms)\b/.test(l.trim()));
  console.log(`Suites (${SUITES.length}): PASS`);
  if (summaryLines.length > 0) {
    console.log(summaryLines.join('\n'));
  }
  process.exit(0);
}

console.error(`Suites (${SUITES.length}): FAIL (exit ${res.status})`);
process.stdout.write(res.stdout || '');
process.stderr.write(res.stderr || '');
process.exit(res.status || 1);
