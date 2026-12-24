'use strict';

const http = require('node:http');
const { WebSocket, WebSocketServer } = require('ws');

const ORIGIN = 'https://valeryvalery-source.github.io';
const TICKETS = 'https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/ticket';
const MAX_BYTES = 16 * 1024;
const hexID = x => typeof x === 'string' && /^[0-9a-f]{32}$/.test(x);
const uint = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff;
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);

async function redeemTicket(token, signal) {
  const response = await fetch(TICKETS, {
    method: 'POST', headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ op: 'redeem', token }), redirect: 'error', signal
  });
  if (!response.ok) throw new Error('Ticket rejected');
  return response.json();
}

// The games own command semantics. Bound their transport envelopes only.
function validSnapshot(v, count) {
  if (!record(v)) return false;
  let keys = Object.keys(v).length;
  if (Array.isArray(v.packets)) {
    return count === 2 && keys === 3 && uint(v.base) && uint(v.ack) && v.packets.length <= 128;
  }
  // Updated MUGEN clients include a numeric revision alongside their input.
  if (v.protocol !== undefined) {
    if (!uint(v.protocol)) return false;
    keys--;
  }
  return uint(v.b) && Array.isArray(v.a) && v.a.length >= count && v.a.length <= 3 &&
    v.a.every(uint) && Array.isArray(v.q) && v.q.length <= 180 && uint(v.f) &&
    (v.h === null || (typeof v.h === 'string' && v.h.length <= 64)) && typeof v.r === 'boolean' &&
    (v.go === undefined ? keys === 6 : keys === 7 && record(v.go));
}

function createServer({
  redeem = redeemTicket, heartbeatMs = 2000, pongTimeoutMs = 8000,
  joinTimeoutMs = 8000, waitingTimeoutMs = 45000
} = {}) {
  const rooms = new Map();
  const wss = new WebSocketServer({
    noServer: true, perMessageDeflate: false, maxPayload: MAX_BYTES,
    maxFragments: 64, maxBufferedChunks: 128, closeTimeout: 1000
  });
  const server = http.createServer({ headersTimeout: 5000, requestTimeout: 10000 }, (req, res) => {
    if (req.method !== 'GET' || req.url !== '/health') return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end('{"ok":true}');
  });

  let windowStart = performance.now(), attempts = 0;
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/play' || req.headers.origin !== ORIGIN ||
        req.headers.upgrade?.toLowerCase() !== 'websocket') {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    }
    const now = performance.now();
    if (now - windowStart >= 1000) {
      windowStart = now;
      attempts = 0;
    }
    if (++attempts > 64 || wss.clients.size >= 256) {
      return socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
    }
    wss.handleUpgrade(req, socket, head, connect);
  });

  function send(peer, text) {
    const { ws } = peer;
    if (ws.readyState !== WebSocket.OPEN) return;
    // A stalled receiver must fall back instead of playing a growing backlog.
    if (ws.bufferedAmount >= MAX_BYTES * 2) return ws.terminate();
    ws.send(text);
  }

  function announce(room) {
    if (!room.seats.every(Boolean)) {
      for (const p of room.seats) if (p) send(p, '["offline"]');
      return;
    }
    // One way between the two furthest peers is half of each relay RTT.
    const times = room.seats.map(p => p.rtt).sort((a, b) => b - a);
    const ms = times.includes(null) ? 1000 :
      Math.max(1, Math.min(10000, Math.round((times[0] + times[1]) / 2)));
    for (const p of room.seats) send(p, JSON.stringify([
      'route', ms, Math.ceil(times[0]), [], Math.max(1, Math.round(p.rtt))
    ]));
  }

  function ping(peer) {
    const now = performance.now();
    if (peer.ws.readyState !== WebSocket.OPEN) return;
    if (peer.probe !== null) {
      if (now - peer.probe >= pongTimeoutMs) peer.ws.terminate();
      return;
    }
    peer.probe = now;
    peer.ws.ping(String(now));
  }

  function membershipChanged(room) {
    clearInterval(room.timer);
    clearTimeout(room.expiry);
    if (!room.seats.some(Boolean)) {
      rooms.delete(room.id);
      return;
    }
    announce(room);
    if (!room.seats.every(Boolean)) {
      room.expiry = setTimeout(() => {
        for (const p of room.seats) if (p) p.ws.terminate();
      }, waitingTimeoutMs);
    }
    room.timer = setInterval(() => {
      for (const p of room.seats) if (p) ping(p);
      if (room.seats.every(Boolean)) announce(room);
    }, heartbeatMs);
  }

  function connect(ws) {
    const peer = { ws, rtt: null, probe: null };
    const auth = new AbortController();
    const deadline = setTimeout(() => ws.terminate(), joinTimeoutMs);
    let joining = false, room, side, latest = 0;
    let start = performance.now(), frames = 0, bytes = 0;

    async function join(token) {
      joining = true;
      const seat = await redeem(token, auth.signal);
      if (ws.readyState !== WebSocket.OPEN) return;
      if (!seat || seat.error || !hexID(seat.room) || ![2, 3].includes(seat.count) ||
          !uint(seat.side) || seat.side >= seat.count) return ws.close(1008);

      const found = rooms.get(seat.room);
      if (found && (found.seats.length !== seat.count || found.seats[seat.side])) {
        return ws.close(1008);
      }
      clearTimeout(deadline);
      side = seat.side;
      room = found || { id: seat.room, seats: Array(seat.count).fill(null) };
      rooms.set(room.id, room);
      room.seats[side] = peer;
      membershipChanged(room);
    }

    function allowed(raw) {
      const now = performance.now();
      if (now - start >= 1000) {
        start = now;
        frames = bytes = 0;
      }
      bytes += raw.length;
      if (++frames <= 180 && bytes <= 1024 * 1024) return true;
      ws.terminate();
      return false;
    }

    ws.on('message', (raw, binary) => {
      if (ws.readyState !== WebSocket.OPEN || !allowed(raw)) return;
      if (binary) return ws.close(1008);
      try {
        const msg = JSON.parse(raw);
        if (!Array.isArray(msg)) return ws.close(1008);
        const [op, serial, value] = msg;
        if (!room) {
          if (joining || op !== 'join' || msg.length !== 2 || !hexID(serial)) return ws.close(1008);
          join(serial).catch(() => ws.close(1008));
          return;
        }
        if (op === 'prefer' && side === 0 && msg.length === 3 && uint(serial) && serial &&
            ['auto','SG','FRA'].includes(value)) {
          if (serial <= (peer.choice || 0)) return;
          peer.choice = serial;
          for (const p of room.seats) if (p && p !== peer) send(p, raw.toString());
          return;
        }
        if (op !== 'input' || msg.length !== 3 || !uint(serial) || !serial) return ws.close(1008);
        if (serial <= latest) return;
        if (!validSnapshot(value, room.seats.length)) return ws.close(1008);
        if (!room.seats.every(Boolean)) return;
        const text = JSON.stringify(['input', side, serial, value]);
        if (Buffer.byteLength(text) > MAX_BYTES) return ws.close(1009);
        latest = serial;
        for (const p of room.seats) if (p !== peer) send(p, text);
      } catch {
        ws.close(1008);
      }
    });
    ws.on('ping', allowed);
    ws.on('pong', data => {
      if (!allowed(data) || peer.probe === null || data.toString() !== String(peer.probe)) return;
      peer.rtt = performance.now() - peer.probe;
      peer.probe = null;
    });
    ws.on('error', () => ws.terminate());
    ws.on('close', () => {
      clearTimeout(deadline);
      auth.abort();
      if (!room) return;
      room.seats[side] = null;
      membershipChanged(room);
    });
    ping(peer);
  }

  return server;
}

module.exports = { createServer };
if (require.main === module) createServer().listen(Number(process.env.PORT || 10000), '0.0.0.0');
