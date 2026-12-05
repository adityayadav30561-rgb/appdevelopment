// Runs the real duel protocol (src/duel/protocol.ts) against a local MQTT-over-WebSocket broker.
//   node scripts/test-duel.mjs
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import mqtt from 'mqtt';
const require = createRequire(import.meta.url);
const { Aedes } = await import('aedes').then((m) => ({ Aedes: m.Aedes ?? m.default }));
const ws = require('websocket-stream');
const { seek, liveFeed, PREFIX } = await import('../src/duel/protocol.ts');

const aedes = typeof Aedes.createBroker === 'function' ? await Aedes.createBroker() : Aedes();
const server = createServer();
ws.createServer({ server }, aedes.handle);
await new Promise((r) => server.listen(18883, r));

const link = () =>
  new Promise((resolve) => {
    const c = mqtt.connect('ws://127.0.0.1:18883', { reconnectPeriod: 0 });
    const ls = new Set();
    c.on('message', (t, p) => ls.forEach((l) => l(t, JSON.parse(p.toString()))));
    c.on('connect', () =>
      resolve({
        publish: (t, m) => c.publish(t, JSON.stringify(m)),
        subscribe: (t) => c.subscribe(t),
        unsubscribe: (t) => c.unsubscribe(t),
        onMessage: (cb) => (ls.add(cb), () => ls.delete(cb)),
        end: () => c.end(true),
      }),
    );
  });
const card = (id, name) => ({ id, name, rank: 'hc', xp: 1500, winRate: 50 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Three players in the lobby: exactly one pair forms, with a shared seed.
const [la, lb, lc] = await Promise.all([link(), link(), link()]);
const got = {};
const players = { a: card('a1', 'Asha'), b: card('b1', 'Bir'), c: card('c1', 'Chen') };
const seekers = {
  a: seek(la, players.a, { onMatched: (m) => (got.a = m) }),
  b: seek(lb, players.b, { onMatched: (m) => (got.b = m) }),
  c: seek(lc, players.c, { onMatched: (m) => (got.c = m) }),
};
await wait(4500);
const matched = Object.keys(got);
assert.equal(matched.length, 2, `expected one pair, got ${matched}`);
const [x, y] = matched.map((k) => got[k]);
assert.equal(x.matchId, y.matchId);
assert.equal(x.seed, y.seed);
assert.equal(x.opp.id, y.me.id);
assert.ok(Math.abs(x.startAt - y.startAt) < 300, 'countdowns line up');
console.log(`✓ lobby: ${x.me.name} vs ${x.opp.name}, same seed ${x.seed}; third player still seeking`);

// 2. Live progress flows both ways; leaving is noticed.
const links = { a: la, b: lb, c: lc };
const [k1, k2] = matched;
const f1 = liveFeed(links[k1], got[k1]);
const f2 = liveFeed(links[k2], got[k2]);
let seen = null, left = false;
f2.onProgress((p) => (seen = p));
f2.onLeft(() => (left = true));
f1.send({ answered: 3, correct: 2, lastCorrectMs: 9000, done: false });
await wait(500);
assert.deepEqual(seen, { answered: 3, correct: 2, lastCorrectMs: 9000, done: false });
f1.close();
await wait(500);
assert.ok(left, 'opponent leaving is detected');
f2.close();
console.log('✓ match: score updates arrive; leaving is detected');

// 3. Private room: the lone lobby player is not pulled in; two room players meet.
const unmatched = ['a', 'b', 'c'].find((k) => !got[k]);
seekers[unmatched].cancel();
const [ld, le] = await Promise.all([link(), link()]);
const room = {};
seek(ld, card('d1', 'Dev'), { room: '4821', onMatched: (m) => (room.d = m) });
await wait(1200);
seek(le, card('e1', 'Esha'), { room: '4821', onMatched: (m) => (room.e = m) });
await wait(3500);
assert.ok(room.d && room.e && room.d.matchId === room.e.matchId, 'room players match');
console.log(`✓ room 4821: ${room.d.me.name} vs ${room.d.opp.name}`);

[la, lb, lc, ld, le].forEach((l) => l.end());
server.close();
aedes.close();
console.log('All duel protocol checks passed.');
process.exit(0);
