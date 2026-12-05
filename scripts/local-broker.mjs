// Local MQTT-over-WebSocket broker for testing live duels without the internet.
//   node scripts/local-broker.mjs            → ws://localhost:18884
//   EXPO_PUBLIC_DUEL_BROKER=ws://<your-lan-ip>:18884 npx expo start
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ws = require('websocket-stream');
const mod = await import('aedes');
const Aedes = mod.Aedes ?? mod.default;
const aedes = typeof Aedes.createBroker === 'function' ? await Aedes.createBroker() : Aedes();
const server = createServer();
ws.createServer({ server }, aedes.handle);
const port = Number(process.env.PORT || 18884);
server.listen(port, () => console.log(`duel broker on ws://localhost:${port}`));
