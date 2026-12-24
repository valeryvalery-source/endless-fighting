'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { setTimeout: sleep } = require('node:timers/promises');
const WebSocket = require('ws');
const { createServer } = require('./server');

const origin = 'https://valeryvalery-source.github.io';
const hex = n => n.toString(16).padStart(32, '0');
const vs = { base: 0, ack: 0, packets: [] };
const mugen = { protocol: 2, b: 0, a: [0, 0, 0], q: [], f: 0, h: 'pan', r: false };

async function waitFor(check) {
  const deadline = Date.now() + 2000;
  while (!check()) {
    if (Date.now() > deadline) assert.fail('Timed out waiting for ' + check);
    await sleep(5);
  }
}

async function fixture(t, options = {}) {
  const grants = new Map(), clients = [];
  const server = createServer({
    heartbeatMs: 30,
    async redeem(token) {
      const seat = grants.get(token);
      grants.delete(token);
      return seat;
    },
    ...options
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const host = '127.0.0.1:' + server.address().port;
  t.after(async () => {
    for (const client of clients) client.terminate();
    await new Promise(resolve => server.close(resolve));
  });
  async function connect(path = '/play', { onPing, ...config } = {}) {
    const ws = new WebSocket('ws://' + host + path, { origin, ...config });
    clients.push(ws);
    ws.messages = [];
    ws.on('message', data => ws.messages.push(JSON.parse(data.toString())));
    if (onPing) ws.on('ping', data => onPing(ws, data));
    ws.sendJSON = value => ws.send(JSON.stringify(value));
    ws.received = type => ws.messages.filter(msg => msg[0] === type);
    ws.closed = () => ws.readyState === WebSocket.CLOSED;
    await once(ws, 'open');
    return ws;
  }
  async function seat(room, count, side, config) {
    const ws = await connect('/play', config);
    const token = hex(clients.length);
    grants.set(token, { room: hex(room), count, side });
    ws.sendJSON(['join', token]);
    await waitFor(() => ws.messages.length > 0);
    return ws;
  }
  return { host, seat, connect, grants };
}

test('health returns JSON and upgrades require the game origin and /play', async t => {
  const { host, connect } = await fixture(t);
  const health = await fetch('http://' + host + '/health');
  assert.equal(health.status, 200);
  assert.match(health.headers.get('content-type'), /application\/json/);
  await health.json();
  await assert.rejects(connect('/other'));
  await assert.rejects(connect('/play', { origin: 'https://example.org' }));
  await assert.rejects(connect('/play', { origin: undefined }));
});

test('routes only to other seats in a complete room and skips stale serials', async t => {
  const { seat } = await fixture(t);
  const a = await seat(1, 2, 0), x = await seat(2, 3, 0);
  const b = await seat(1, 2, 1), y = await seat(2, 3, 1);
  assert.deepEqual(x.messages[0], ['offline']);
  assert.deepEqual(y.messages[0], ['offline']);
  const z = await seat(2, 3, 2);
  const all = [a, b, x, y, z];
  await waitFor(() => all.every(ws => ws.received('route').length >= 2));
  for (const ws of all) {
    const ms = ws.received('route')[1][1];
    assert(Number.isInteger(ms) && ms >= 1 && ms < 1000);
  }
  for (const serial of [2, 2, 1, 3]) a.sendJSON(['input', serial, vs]);
  z.sendJSON(['input', 1, mugen]);
  y.sendJSON(['input', 1, mugen]);
  await waitFor(() => b.received('input').length >= 2 && x.received('input').length >= 2 &&
    y.received('input').length && z.received('input').length);
  assert.deepEqual(a.received('input'), []);
  assert.deepEqual(b.received('input'), [2, 3].map(n => ['input', 0, n, vs]));
  assert.deepEqual(x.received('input').sort(), [['input', 1, 1, mugen], ['input', 2, 1, mugen]]);
  assert.deepEqual(y.received('input'), [['input', 2, 1, mugen]]);
  assert.deepEqual(z.received('input'), [['input', 1, 1, mugen]]);
  z.close();
  await waitFor(() => [x, y].every(ws => ws.messages.at(-1)[0] === 'offline'));
  assert.equal(a.messages.at(-1)[0], 'route');
});

test('rejects unknown tickets, malformed or premature frames and invalid input values', async t => {
  const { connect, seat } = await fixture(t);
  for (const frame of ['{', ['join', 'invalid'], ['join', hex(999)], ['input', 1, vs]]) {
    const ws = await connect();
    ws.send(typeof frame === 'string' ? frame : JSON.stringify(frame));
    await waitFor(ws.closed);
  }
  for (const [i, frame] of [
    ['input', 0, vs], ['input', 2 ** 32, vs], ['input', 1.5, vs],
    ['input', 1, null], ['input', 1, { ...vs, packets: 'wrong' }],
    ['input', 1, { ...mugen, q: 'wrong' }], ['input', 1, { ...mugen, a: [-1, 0] }],
    ['input', 1, { ...vs, packets: Array(129).fill(null) }],
    ['input', 1, { ...mugen, q: Array(181).fill(null) }],
    ['input', 1, { ...vs, packets: ['x'.repeat(16384)] }]
  ].entries()) {
    const a = await seat(10 + i, 2, 0), b = await seat(10 + i, 2, 1);
    b.sendJSON(frame);
    await waitFor(b.closed);
    assert.deepEqual(a.received('input'), []);
  }
});

test('redeems a valid ticket once using a plain text POST', async t => {
  const { connect } = await fixture(t, { redeem: undefined });
  const post = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ room: hex(3), count: 2, side: 0 }));
  const ws = await connect();
  ws.sendJSON(['join', hex(77)]);
  await waitFor(() => ws.messages.length > 0);
  assert.deepEqual(ws.messages, [['offline']]);
  assert.equal(post.mock.callCount(), 1);
  const [url, init] = post.mock.calls[0].arguments;
  assert.equal(url, 'https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/ticket');
  assert.equal(init.method, 'POST');
  assert.equal(new Headers(init.headers).get('content-type'), 'text/plain');
  assert.deepEqual(JSON.parse(init.body), { op: 'redeem', token: hex(77) });
});

test('three players use half the sum of the two longest relay RTTs', async t => {
  const { seat } = await fixture(t, { heartbeatMs: 100 });
  let clock = 0;
  t.mock.method(performance, 'now', () => clock);
  const players = [];
  for (const rtt of [60, 140, 12]) {
    players.push(await seat(2, 3, players.length, {
      autoPong: false,
      onPing(ws, data) {
        clock += rtt;
        ws.pong(data);
      }
    }));
  }
  await waitFor(() => players.every(ws => ws.received('route').length >= 2));
  for (const ws of players) assert.deepEqual(ws.received('route')[1].slice(0,2), ['route', 100]);
});

test('rejects duplicate seats and invalid grants without displacing a player', async t => {
  const { seat, grants, connect } = await fixture(t);
  const a = await seat(7, 2, 0);
  for (const [side, count] of [[0, 2], [1, 3], [2, 2], [1, 4]]) {
    const bad = await connect();
    grants.set(hex(44), { room: hex(7), count, side });
    bad.sendJSON(['join', hex(44)]);
    await waitFor(bad.closed);
  }
  const b = await seat(7, 2, 1);
  const data = { ...vs, packets: [['f', 9, 512]] };
  b.sendJSON(['input', 0xffffffff, data]);
  await waitFor(() => a.received('input').length);
  assert.deepEqual(a.received('input'), [['input', 1, 0xffffffff, data]]);
});

test('rate limit includes stale snapshots', async t => {
  const { seat } = await fixture(t);
  const a = await seat(8, 2, 0), b = await seat(8, 2, 1);
  for (let i = 0; i < 200; i++) b.sendJSON(['input', 1, vs]);
  await waitFor(() => b.closed() && a.messages.at(-1)[0] === 'offline');
  assert.equal(a.received('input').length, 1);
});

test('stalled redemption is cancelled at the join deadline', async t => {
  let aborted = false;
  const { connect } = await fixture(t, {
    joinTimeoutMs: 100,
    redeem: async (token, signal) => {
      await once(signal, 'abort');
      aborted = true;
      return { room: hex(1), count: 2, side: 0 };
    }
  });
  const ws = await connect();
  ws.sendJSON(['join', hex(2)]);
  await waitFor(() => aborted && ws.closed());
  assert.deepEqual(ws.messages, []);
});

test('expires unjoined and incomplete clients', async t => {
  const { connect, seat } = await fixture(t, { joinTimeoutMs: 120, waitingTimeoutMs: 180 });
  const idle = await connect(), waiting = await seat(3, 2, 0);
  await waitFor(() => idle.closed() && waiting.closed());
});

test('missing pong removes the lost seat and notifies its partner', async t => {
  const { seat } = await fixture(t, { pongTimeoutMs: 180 });
  const a = await seat(4, 2, 0), b = await seat(4, 2, 1, { autoPong: false });
  await waitFor(() => a.received('route').length);
  await waitFor(() => b.closed() && a.messages.at(-1)[0] === 'offline');
  assert(!a.closed());
});
