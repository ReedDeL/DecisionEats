import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';

// The Pages project uses npm run web:build for all branches. An explicit
// local preview is available without reconfiguring the shared Pages project.
const branch = process.env.CF_PAGES_BRANCH;
const localDemo = process.argv.includes('--demo');
const previousPreview = branch === 'codex/student-beta-demo';
if (localDemo && branch && branch !== 'demo') {
  throw new Error('Use the demo branch or run web:demo outside Pages.');
}
const demo = localDemo || branch === 'demo' || previousPreview;
const output = localDemo ? 'output/demo/dist' : 'dist';
const env = { ...process.env };
if (demo) {
  for (const name of Object.keys(env)) {
    if (name.startsWith('EXPO_PUBLIC_')) delete env[name];
  }
  env.EXPO_NO_DOTENV = '1';
  env.EXPO_PUBLIC_DEMO_MODE = '1';
} else {
  env.EXPO_PUBLIC_DEMO_MODE = '0';
}

execFileSync(
  process.execPath,
  ['node_modules/expo/bin/cli', 'export', '--platform', 'web', '--output-dir', output, '--clear'],
  { env, stdio: 'inherit' }
);

if (demo) {
  const welcome = join(output, 'welcome.html');
  const html = await readFile(welcome, 'utf8');
  const marker = '<html lang="en">';
  if (!html.includes(marker)) throw new Error('Missing welcome page demo marker');
  await writeFile(
    welcome,
    html
      .replace(marker, '<html lang="en" data-demo>')
      .replace('<title>DecisionEats |', '<title>DecisionEats Demo |')
  );
  // Preserve existing invitations while keeping the new host canonical.
  if (previousPreview) {
    await writeFile(
      join(output, '_redirects'),
      '/* https://demo.decisioneats.pages.dev/:splat 302\n'
    );
  }

  const headers = join(output, '_headers');
  const baseline = await readFile(headers, 'utf8');
  const policy = [
    "  Content-Security-Policy: connect-src 'self' data: blob:; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
    '  X-Robots-Tag: noindex',
  ].join('\n');
  if (!baseline.startsWith('/*\n')) throw new Error('Missing default headers');
  await writeFile(
    headers,
    baseline
      .replace('/*\n', '/*\n' + policy + '\n')
      .replace('geolocation=()', 'camera=(), geolocation=()')
  );
}
