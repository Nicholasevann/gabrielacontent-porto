import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const mode = process.argv[2];
const cli = fileURLToPath(
  new URL('../node_modules/next/dist/bin/next', import.meta.url),
);
const args =
  mode === 'build'
    ? [cli, 'build', '--webpack']
    : [
        cli,
        mode,
        '--hostname',
        process.env.HOST || '0.0.0.0',
        '--port',
        process.env.PORT || '3016',
      ];
if (mode === 'dev') args.push('--webpack');
const server = spawn(process.execPath, args, {
  stdio: 'inherit',
  windowsHide: true,
  env: {
    ...process.env,
    ...(process.platform === 'win32' ? { UV_THREADPOOL_SIZE: '1' } : {}),
    GABRIELA_ALLOW_SETUP: process.env.GABRIELA_ALLOW_SETUP ?? '1',
    NEXT_TELEMETRY_DISABLED: '1',
  },
});
server.on('exit', (code) => process.exit(code ?? 1));
