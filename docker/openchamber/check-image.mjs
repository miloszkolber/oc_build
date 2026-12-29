import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { createHmac } from 'node:crypto';
assert.notEqual(process.getuid(), 0);
assert.equal(process.versions.node, '24.24.0', 'runtime must be the pinned Node.js patch release');
const run = (command, args) => {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 30000 });
  assert.equal(result.status, 0, result.stderr || result.error?.message);
  return result.stdout.trim();
};
assert(!existsSync('/opt/openchamber/extensions/agent-browser'), 'Archived extension must not be packaged');
{
  const root = '/opt/openchamber';
  assert.equal(run('id', ['-un']), 'core');
  assert.match(run('workspace', ['bash', '/usr/local/share/sandbox/check-image.sh']), /sandbox image check OK/);
  assert.match(run('env', ['OPENCODE_SERVER_PASSWORD=fixture', 'workspace', 'bash', '-ec',
    'test -z "${OPENCODE_SERVER_PASSWORD+x}${NODE_ENV+x}"; test -d "$TMPDIR"; node --version']), /^v22\./);
  const failed = spawnSync('workspace', ['bash', '-c', 'echo "$HOME"; exit 42'], { encoding: 'utf8' });
  assert.equal(failed.status, 42);
  assert.match(failed.stdout.trim(), /^\/tmp\/workspace\.[a-zA-Z0-9]+\/home$/);
  assert(!existsSync(failed.stdout.trim()));
  assert.equal(JSON.parse(readFileSync(`${root}/package.json`)).version, process.env.EXPECTED_VERSION);
  {
    const { createExternalPluginBridgeRuntime } = await import(`${root}/build/server/lib/opencode/external-plugin-bridge.js`);
    const bridge = createExternalPluginBridgeRuntime({
      fsPromises: fs.promises, path, dataDir: '/tmp/bridge-check',
      readSettings: async () => ({}), isExternalLocal: () => true,
      ensureCredentials: () => ({ token: 'fixture', url: 'http://127.0.0.1:1' }),
    });
    await bridge.syncBridge();
    const record = JSON.parse(readFileSync(bridge.bridgeFilePath, 'utf8'));
    assert.equal(record.pidNamespace, fs.readlinkSync('/proc/self/ns/pid'));
    const { default: plugin } = await import(`${bridge.pluginDirectory}/index.js`);
    const expected = createHmac('sha256', 'fixture').update('challenge').digest('base64url');
    let prove;
    const hooks = new Proxy({}, { get: () => async () => {} });
    const ctx = new Proxy({
      rpc: { register: async (_, methods) => { prove = methods.prove; } },
      event: { subscribe: async function* () {} },
    }, { get: (target, key) => target[key] ?? hooks });
    const proof = async () => (await prove({ nonce: 'challenge' })).proof;
    const publish = owner => writeFileSync(bridge.bridgeFilePath, JSON.stringify(owner));
    const stop = await plugin.setup(ctx);
    try {
      assert.equal(await proof(), expected);
      publish({ ...record, instance: 'stale' });
      assert.equal(await proof(), '');
      publish({ ...record, pidNamespace: null });
      assert.equal(await proof(), '');
    } finally { stop(); }

    // Model a nested writer: the host PID is real, only its inner PID is simulated.
    const inner = 2147483647;
    const original = fs.readFileSync;
    fs.readFileSync = (file, ...args) => {
      const data = original(file, ...args);
      return file === `/proc/${process.pid}/status` ? data.replace(/^NSpid:.*$/m, `$&\t${inner}`) : data;
    };
    try {
      publish({ ...record, pid: inner });
      const dispose = await plugin.setup(ctx);
      try {
        assert.equal(await proof(), expected, 'translated owner must prove the connection');
        publish({ ...record, pid: inner, pidNamespace: 'pid:[0]' });
        assert.equal(await proof(), '');
        publish({ ...record, pid: inner - 1 });
        assert.equal(await proof(), '');
        publish(record);
        await bridge.cleanupBridge();
        assert(!existsSync(bridge.bridgeFilePath));
        assert.equal(await proof(), '');
      } finally { dispose(); }
    } finally { fs.readFileSync = original; }
  }
  for (const dir of ['build', 'dist', 'node_modules']) assert(existsSync(`${root}/${dir}`));
  if (existsSync(`${root}/build/server/vendor/account-core/index.js`)) {
    const accountCore = await import(`${root}/build/server/vendor/account-core/index.js`);
    assert.equal(typeof accountCore.createAccountKeysRuntime, 'function', 'bundled account-core must load');
  }
  assert(!existsSync('/usr/lib/chromium/chromium'));
  assert(!existsSync(`${root}/dist/browser-panel.css`));
  run('git', ['--version']); run('sh', ['-n', '/entrypoint.sh']);
  run('ssh', ['-V']);
  run('/bin/ps', ['-axo', 'pid=,ppid=,pgid=,stat=,lstart=,comm=']);
  assert.equal(run('/usr/bin/env', ['node', '-e', 'console.log("env-node")']), 'env-node');
  assert.equal(run('sh', ['-c', 'mkdir -p /tmp/shell-check; printf shell-tools | tee /tmp/shell-check/a >/dev/null; cp /tmp/shell-check/a /tmp/shell-check/b; cat /tmp/shell-check/b | grep shell-tools; rm -rf /tmp/shell-check']), 'shell-tools');
  assert.match(run('tar', ['--version']), /GNU tar/, 'tar must be GNU tar so upstream archive extraction auto-detects compression');
  const bz2Fixture = 'QlpoOTFBWSZTWYWKXZcAAG37gMmQAARAAVWAAAhiRJ5ACAggAFQ0gnoAmRkPKCSmpoyNNBpiB93oMhBB6EIlecTaWcECHBdjrd4sHCKMQbTqk8GbmjOdr56OUVUWdSIgPxdyRThQkIWKXZc=';
  mkdirSync('/tmp/tar-check', { recursive: true });
  writeFileSync('/tmp/tar-check.tar.bz2', Buffer.from(bz2Fixture, 'base64'));
  run('tar', ['xf', '/tmp/tar-check.tar.bz2', '-C', '/tmp/tar-check']);
  assert.equal(readFileSync('/tmp/tar-check/a.txt', 'utf8'), 'hello\n');
  const pty = createRequire(`${root}/package.json`)('node-pty');
  const terminal = pty.spawn('/bin/bash', ['-c', 'printf pty-ready'], { name: 'xterm-256color', cwd: '/tmp', cols: 80, rows: 24, env: { ...process.env, HOME: '/tmp' } });
  let terminalOutput = '';
  terminal.onData(data => { terminalOutput += data; });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { terminal.kill(); reject(new Error('PTY I/O timeout')); }, 10000);
    terminal.onExit(event => { clearTimeout(timeout); event.exitCode === 0 ? resolve() : reject(new Error(`PTY exit ${event.exitCode}`)); });
  });
  assert.match(terminalOutput, /pty-ready/);
  run('sh', ['-c', 'cd /tmp && HOME=/tmp git init -q image-check && git -C image-check status --porcelain']);
  run('sh', ['-c', 'export HOME=/tmp; git -C /tmp/image-check -c user.name=ImageCheck -c user.email=image-check@example.invalid commit -q --allow-empty -m fixture; git -C /tmp/image-check worktree add -q -b probe /tmp/image-worktree; git -C /tmp/image-worktree status --porcelain; git -C /tmp/image-check worktree remove /tmp/image-worktree']);
  run('node', ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    process.env.HOME = '/tmp/image-check';
    const { isGitRepository } = await import('${root}/build/server/lib/git/service.js');
    const { vcsInitRefusal, unsupportedRepositoryRootReason } = await import('${root}/build/server/lib/git/repository-root.js');
    delete process.env.OPENCHAMBER_ALLOWED_HOME_REPOSITORY;
    assert.equal(await isGitRepository('/tmp/image-check'), false);
    process.env.OPENCHAMBER_ALLOWED_HOME_REPOSITORY = '/tmp';
    assert.equal(await isGitRepository('/tmp/image-check'), false);
    process.env.OPENCHAMBER_ALLOWED_HOME_REPOSITORY = '/tmp/image-check';
    assert.equal(await isGitRepository('/tmp/image-check'), true);
    assert.equal(await isGitRepository('/tmp'), false);
    assert.equal(unsupportedRepositoryRootReason('/'), 'filesystem-root');
    assert(vcsInitRefusal('POST', '/api/vcs/init', { 'x-opencode-directory': '/tmp/image-check' }));
    assert(vcsInitRefusal('POST', '/api/vcs/init', { 'x-opencode-directory': '/' }));
    delete process.env.OPENCHAMBER_ALLOWED_HOME_REPOSITORY;
    assert.equal(await isGitRepository('/tmp/image-check'), false);
    process.env.HOME = '/tmp';
    assert.equal(await isGitRepository('/tmp/image-check'), true);
  `]);
  assert.equal(run('node', [`${root}/build/bin/cli.js`, '--version']), process.env.EXPECTED_VERSION);
  // Direct imports alone cannot detect an unpatched precompiled server entry.
  const home = '/tmp/image-check';
  const data = '/tmp/served-check';
  const api = createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/api/info') return res.end(JSON.stringify({ version: '2.6.7', pid: process.pid }));
    res.writeHead(404).end('{}');
  });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  const url = 'http://127.0.0.1:18498';
  const server = spawn('/bin/sh', ['/entrypoint.sh'], {
    cwd: home, stdio: 'ignore',
    env: {
      PATH: process.env.PATH, NODE_ENV: 'production', HOME: home,
      OPENCHAMBER_HOST: '127.0.0.1', OPENCHAMBER_PORT: '18498',
      OPENCHAMBER_DATA_DIR: data, OPENCHAMBER_ALLOWED_HOME_REPOSITORY: home,
      OPENCODE_HOST: `http://127.0.0.1:${api.address().port}`, OPENCODE_SKIP_START: 'true',
    },
  });
  const exit = once(server, 'exit');
  try {
    const request = (route, method = 'GET') => fetch(url + route, { method, signal: AbortSignal.timeout(5000) });
    const deadline = Date.now() + 30000;
    while (!(await request('/health').catch(() => null))?.ok) {
      assert(server.exitCode === null && Date.now() < deadline, 'packaged CLI failed to start');
      await delay(150);
    }
    assert.deepEqual(await (await request('/api/openchamber/update-check')).json(), { available: false });
    const install = await request('/api/openchamber/update-install', 'POST');
    assert.equal(install.status, 503);
    assert.match((await install.json()).error, /In-app updates are disabled/);
    assert.equal((await (await request(`/api/git/check?directory=${home}`)).json()).isGitRepository, true);
    while (!existsSync(`${data}/runtime-bridge.json`)) {
      assert(server.exitCode === null && Date.now() < deadline, 'packaged CLI did not publish the bridge');
      await delay(150);
    }
    const bridge = JSON.parse(readFileSync(`${data}/runtime-bridge.json`, 'utf8'));
    assert.equal(bridge.pidNamespace, fs.readlinkSync('/proc/self/ns/pid'));
    assert.match(readFileSync(`${data}/plugins/openchamber/index.js`, 'utf8'), /matchesBridgeOwner/);
  } finally {
    server.kill('SIGKILL');
    api.closeAllConnections();
    api.close();
    await exit;
  }
  for (const directory of ['build']) for (const file of readdirSync(`${root}/${directory}`, { recursive: true })) {
    if (/\.(js|mjs|cjs)$/.test(file) && !/\.(test|spec)\./.test(file)) run('node', ['--check', `${root}/${directory}/${file}`]);
  }
  console.log('App image passed: upstream web app, Git/shell, no Chromium or archived extension');
}
