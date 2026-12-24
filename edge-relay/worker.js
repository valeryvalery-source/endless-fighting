const GAME_ORIGINS = new Set([
  'https://valeryvalery-source.github.io',
  'https://endless-fighting.viktorxu1551.workers.dev'
]);
const TICKETS = 'https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/ticket';
const LIMIT = 16 * 1024;
const encoder = new TextEncoder();
const uint = n => Number.isInteger(n) && n >= 0 && n <= 0xffffffff;
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const reject = status => new Response(null, {status});

// Only the coarse relay hint lives in the socket attachment. Do not forward
// the incoming IP, country, city or coordinates to the room or other players.
const hints = new Set(['apac','weur','eeur','apac-ne','apac-se','oc','wnam','enam']);
function nearby(cf) {
  if (!cf) return '';
  const {country, continent, timezone = ''} = cf;
  if (['JP','KR','TW','CN','MN'].includes(country)) return 'apac-ne';
  if (['SG','ID','MY','VN','TH','PH','BN','KH','LA','MM','HK','MO','TL'].includes(country)) return 'apac-se';
  if (['PL','CZ','UA','RO','BG','HU','SK','LT','LV','EE','MD','RS','BY','GR','FI','TR'].includes(country)) return 'eeur';
  if (continent === 'EU') return 'weur';
  if (continent === 'OC') return 'oc';
  if (continent === 'NA') return /Los_Angeles|Denver|Phoenix|Vancouver|Edmonton|Tijuana|Anchorage|Honolulu/.test(timezone) ? 'wnam' : 'enam';
  if (continent === 'SA') return 'enam';
  if (continent === 'AS') return 'apac';
  return '';
}

// Redeem a single-use seat before choosing a room. Never forward the
// potentially sensitive original handshake, protocol list or URL.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.search) return reject(400);
    if (url.pathname === '/health') {
      return Response.json({ok:true}, {headers:{'Cache-Control':'no-store'}});
    }
    const route = /^\/([a-z-]+)\/(play|ping)$/.exec(url.pathname);
    if (!route || !hints.has(route[1])) return reject(404);
    if (route[2] === 'ping') {
      const origin = request.headers.get('Origin') ||
        (request.headers.get('Sec-Fetch-Site') === 'same-origin' ? url.origin : '');
      if (!GAME_ORIGINS.has(origin)) return reject(403);
      // Separate destination from all game rooms. No ticket or seat required.
      const region = route[1];
      const probe = env.ROOMS.get(env.ROOMS.idFromName(region + ':probe'), {locationHint:region});
      const result = await probe.fetch('https://room.internal/ping');
      return new Response(null, {status:result.status, headers:{
        'Access-Control-Allow-Origin':origin, 'Vary':'Origin', 'Cache-Control':'no-store'
      }});
    }
    if (!GAME_ORIGINS.has(request.headers.get('Origin')) ||
        request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return reject(403);
    const protocols = request.headers.get('Sec-WebSocket-Protocol') || '';
    const match = /^endless,\s*ticket\.([0-9a-f]{32})$/.exec(protocols);
    if (!match) return reject(403);
    let seat;
    try {
      const result = await fetch(TICKETS, {
        method:'POST', headers:{'Content-Type':'text/plain'},
        body:JSON.stringify({op:'redeem', token:match[1]}), redirect:'manual',
        signal:AbortSignal.timeout(8000)
      });
      if (!result.ok) return reject(403);
      seat = await result.json();
    } catch { return reject(503); }
    if (!record(seat) || seat.error || typeof seat.room !== 'string' ||
        !/^[0-9a-f]{32}$/.test(seat.room) || ![2,3].includes(seat.count) ||
        !uint(seat.side) || seat.side >= seat.count) return reject(403);
    const region = route[1];
    const id = env.ROOMS.idFromName(region + ':' + seat.room);
    const room = env.ROOMS.get(id, {locationHint:region});
    return room.fetch('https://room.internal/', {
      headers:{Upgrade:'websocket', 'X-Near':nearby(request.cf), 'X-Seat':String(seat.side), 'X-Count':String(seat.count)}
    });
  }
};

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

// A single object handles a single match in one preferred region. No database
// writes per frame. Socket attachments carry counters across object eviction.
export class GameRoom {
  constructor(ctx) {
    this.ctx = ctx;
    this.timer = null;
    this.waitingSince = 0;
    if (this.peers().length) this.start();
  }
  peers() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === WebSocket.OPEN);
  }
  start() {
    if (!this.timer) this.timer = setInterval(() => this.tick(), 2000);
  }
  send(ws, data) {
    if (ws.readyState !== WebSocket.OPEN) return;
    try { ws.send(data); } catch { ws.close(1011); }
  }
  fetch(request) {
    if (new URL(request.url).pathname === '/ping') return reject(204);
    const side = Number(request.headers.get('X-Seat'));
    const count = Number(request.headers.get('X-Count'));
    const peers = this.peers();
    if (peers.some(ws => {
      const p = ws.deserializeAttachment();
      return p.count !== count || p.side === side;
    })) return reject(409);
    const [client, ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws);
    const hint = request.headers.get('X-Near');
    ws.serializeAttachment({side, count, hint:hints.has(hint)?hint:'', latest:0, time:Date.now(), frames:0, bytes:0, probe:null, rtt:null});
    this.start();
    this.tick();
    return new Response(null, {
      status:101, webSocket:client, headers:{'Sec-WebSocket-Protocol':'endless'}
    });
  }
  tick() {
    const now = Date.now();
    for (const ws of this.peers()) {
      const p = ws.deserializeAttachment();
      if (p.probe === null) {
        p.probe = now;
        ws.serializeAttachment(p);
        this.send(ws, JSON.stringify(['probe', now]));
      } else if (now - p.probe >= 8000) ws.close(1008, 'Probe timeout');
    }
    this.announce();
  }
  announce() {
    const peers = this.peers();
    if (!peers.length) {
      clearInterval(this.timer);
      this.timer = null;
      this.waitingSince = 0;
      return;
    }
    if (peers.length !== peers[0].deserializeAttachment().count) {
      this.waitingSince ||= Date.now();
      for (const ws of peers) {
        if (Date.now() - this.waitingSince > 45000) ws.close(1008, 'Incomplete room');
        else this.send(ws, '["offline"]');
      }
      return;
    }
    this.waitingSince = 0;
    const seats = peers.map(ws => ws.deserializeAttachment());
    const times = seats.map(p => p.rtt).sort((a,b) => b-a);
    if (times.includes(null)) return;
    const ms = Math.max(1,Math.min(10000,Math.round((times[0]+times[1])/2)));
    // All seats must test the same routes, even for intercontinental parties.
    const extra = [...new Set(seats.map(p => p.hint).filter(h => h && h !== 'apac' && h !== 'weur'))].sort();
    const worst = Math.max(1, Math.min(10000, times[0]));
    peers.forEach((ws,i) => this.send(ws, JSON.stringify([
      'route',ms,worst,extra,Math.max(1, Math.min(10000, seats[i].rtt))
    ])));
  }
  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > LIMIT) return ws.close(1009);
    const size = encoder.encode(raw).length;
    if (size > LIMIT) return ws.close(1009);
    const now = Date.now(), p = ws.deserializeAttachment();
    if (now - p.time >= 1000) {
      p.time = now;
      p.frames = p.bytes = 0;
    }
    p.bytes += size;
    if (++p.frames > 180 || p.bytes > 1024*1024) return ws.close(1008);
    let msg;
    try { msg = JSON.parse(raw); } catch { return ws.close(1008); }
    if (!Array.isArray(msg)) return ws.close(1008);
    const [op,seq,data] = msg;
    if (op === 'echo' && msg.length === 2 && p.probe !== null && seq === p.probe) {
      const first = p.rtt === null;
      p.rtt = now - p.probe;
      p.probe = null;
      ws.serializeAttachment(p);
      if (first) this.announce();
      return;
    }
    if (op === 'prefer' && msg.length === 3 && p.side === 0 && uint(seq) && seq &&
        ['auto','AP','EU','NEA','SEA','EE','OC','NA-E','NA-W'].includes(data)) {
      if (seq <= (p.choice || 0)) return ws.serializeAttachment(p);
      p.choice = seq;
      ws.serializeAttachment(p);
      for (const peer of this.peers()) if (peer !== ws) this.send(peer, raw);
      return;
    }
    if (op !== 'input' || msg.length !== 3 || !uint(seq) || !seq ||
        !validSnapshot(data, p.count)) return ws.close(1008);
    const peers = this.peers();
    if (seq <= p.latest || peers.length !== p.count) return ws.serializeAttachment(p);
    const text = JSON.stringify(['input', p.side, seq, data]);
    if (encoder.encode(text).length > LIMIT) return ws.close(1009);
    p.latest = seq;
    ws.serializeAttachment(p);
    for (const peer of peers) if (peer !== ws) this.send(peer, text);
  }
  webSocketClose(ws) {
    // A dropped TCP connection can report 1006, which cannot be sent back.
    ws.close(1000);
    this.announce();
  }
  webSocketError(ws) {
    ws.close(1011);
    this.announce();
  }
}
