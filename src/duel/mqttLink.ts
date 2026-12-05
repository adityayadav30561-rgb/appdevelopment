import mqtt from 'mqtt';
import type { Link } from './protocol';

/**
 * Public demo brokers (no account, secure WebSockets on standard ports).
 * For production, point EXPO_PUBLIC_DUEL_BROKER at your own broker or swap this
 * file for Supabase Realtime / a socket server: the protocol does not change.
 */
const BROKERS = (process.env.EXPO_PUBLIC_DUEL_BROKER ?? 'wss://broker.emqx.io:8084/mqtt,wss://broker.hivemq.com:8884/mqtt')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function tryConnect(url: string, timeoutMs: number): Promise<mqtt.MqttClient> {
  return new Promise((resolve, reject) => {
    const client = mqtt.connect(url, {
      clientId: `vardi_${Math.random().toString(16).slice(2, 10)}`,
      clean: true,
      connectTimeout: timeoutMs,
      reconnectPeriod: 2000,
      keepalive: 30,
      protocolVersion: 4,
    });
    const timer = setTimeout(() => {
      client.end(true);
      reject(new Error(`timeout ${url}`));
    }, timeoutMs + 500);
    client.once('connect', () => {
      clearTimeout(timer);
      resolve(client);
    });
    client.once('error', (e) => {
      clearTimeout(timer);
      client.end(true);
      reject(e);
    });
  });
}

export async function connectLink(timeoutMs = 7000): Promise<Link> {
  let lastErr: unknown;
  for (const url of BROKERS) {
    try {
      const client = await tryConnect(url, timeoutMs);
      const listeners = new Set<(t: string, m: any) => void>();
      client.on('message', (topic, payload) => {
        let msg: unknown;
        try {
          msg = JSON.parse(payload.toString());
        } catch {
          return;
        }
        listeners.forEach((l) => l(topic, msg));
      });
      return {
        publish: (topic, msg) => client.publish(topic, JSON.stringify(msg), { qos: 0 }),
        subscribe: (topic) => client.subscribe(topic, { qos: 0 }),
        unsubscribe: (topic) => client.unsubscribe(topic),
        onMessage: (cb) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        end: () => client.end(true),
      };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error('No duel server reachable');
}
