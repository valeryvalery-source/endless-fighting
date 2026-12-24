// Run the real Worker and SQLite-backed Durable Object in local workerd.
// Only the ticket exchange is simulated. Tests need no account or network.
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {after, test} from 'node:test';
import {Miniflare, Response, convertV4MiniflareOptions} from 'miniflare';

const origin = 'https://valeryvalery-source.github.io';
const base = 'https://relay.test';
const grants = new Map();
const service = new Miniflare(convertV4MiniflareOptions({
  modules:true, scriptPath:'worker.js', compatibilityDate:'2026-03-01',
  durableObjects:{ROOMS:{className:'GameRoom',useSQLite:true}},
  async outboundService(request) {
    assert.equal(request.method, 'POST');
    assert.equal(request.url, 'https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/ticket');
    const payload = await request.json();
    assert.deepEqual(payload, {op:'redeem', token:payload.token});
    const seat = grants.get(payload.token);
    grants.delete(payload.token);
    if (!seat) return new Response(null,{status:410});
    return Response.json(seat);
  }
}));
after(() => service.dispose());

let serial = 0;
function grant(room, side, count = 2) {
  const token = (++serial).toString(16).padStart(32,'0');
  grants.set(token, {room:room.padStart(32,'0'),side,count});
  return token;
}
function join(token, path = '/apac/play', source = origin, cf) {
  return service.dispatchFetch(base+path,{
    cf, headers:{Origin:source, Upgrade:'websocket','Sec-WebSocket-Protocol':'endless, ticket.'+token}
  });
}
async function waitUntil(predicate) {
  const until = Date.now()+3500;
  while (!predicate()) {
    if (Date.now() >= until) assert.fail('Timeout waiting for '+predicate);
    await sleep(5);
  }
}
async function connect(t, token, path, cf) {
  const response = await join(token,path,origin,cf);
  assert.equal(response.status,101);
  assert.equal(response.headers.get('Sec-WebSocket-Protocol'),'endless');
  const ws = response.webSocket;
  const received = [];
  ws.addEventListener('message',e => {
    const msg = JSON.parse(e.data);
    received.push(msg);
    if (msg[0] === 'probe') ws.send(JSON.stringify(['echo',msg[1]]));
  });
  ws.accept();
  t.after(() => {if (ws.readyState === 1) ws.close(1000);});
  return {ws, send:msg => ws.send(JSON.stringify(msg)), messages:kind => received.filter(m => m[0]===kind)};
}

test('health is public, other entry points require the game origin and single-use ticket',async t => {
  const res = await service.dispatchFetch(base+'/health');
  assert.deepEqual(await res.json(),{ok:true});
  const token = grant('1',0);
  assert.equal((await join(token,'/apac/play','https://example.com')).status,403);
  const mirror='https://endless-fighting.viktorxu1551.workers.dev';
  assert.equal((await join(token,'/apac/play',mirror+'.invalid')).status,403);
  const other=await join(grant('15',1),'/apac/play',mirror);
  assert.equal(other.status,101);
  other.webSocket.accept();
  other.webSocket.close(1000);
  assert.equal((await join(token,'/us/play')).status,404);
  assert.equal((await join(token,'/apac/play?pin=1234')).status,400);
  assert.equal((await join('1234')).status,403);
  assert.equal((await join(grant('1',3))).status,403);
  await connect(t,token);
  assert.equal((await join(token)).status,403);
  assert.equal((await join(grant('1',0))).status,409);
});

test('versus route, deduplication, private rooms, region isolation and disconnect',async t => {
  const a = await connect(t,grant('2',0));
  const foreign = await connect(t,grant('2',1),'/weur/play');
  const other = await connect(t,grant('3',1));
  await waitUntil(() => a.messages('offline').length && foreign.messages('offline').length);
  const b = await connect(t,grant('2',1));
  await waitUntil(() => a.messages('route').length && b.messages('route').length);
  const ms = a.messages('route')[0][1];
  assert(ms>=1 && ms<=10000);
  const vs = {base:0,ack:0,packets:[['f',1,0]]};
  for (const seq of [5,5,4,6]) a.send(['input',seq,vs]);
  await waitUntil(() => b.messages('input').length>=2);
  assert.deepEqual(b.messages('input'),[['input',0,5,vs],['input',0,6,vs]]);
  for (const client of [a,foreign,other]) assert.equal(client.messages('input').length,0);
  const before = a.messages('offline').length;
  b.ws.close(1000);
  await waitUntil(() => a.messages('offline').length>before);
});

test('three-person MUGEN waits for a full room, then broadcasts both ways',async t => {
  const clients = [];
  for (let seat=0;seat<3;seat++) {
    if (seat===2) assert.equal(clients[0].messages('route').length,0);
    clients.push(await connect(t,grant('4',seat,3),'/weur/play'));
  }
  await waitUntil(() => clients.every(c => c.messages('route').length));
  const frame = {protocol:2,a:[0,0,0],b:0,q:[],f:0,h:'pan',r:true};
  clients[2].send(['input',1,frame]);
  await waitUntil(() => clients[0].messages('input').length && clients[1].messages('input').length);
  assert.deepEqual(clients[0].messages('input'),[['input',2,1,frame]]);
  assert.equal(clients[2].messages('input').length,0);
  clients[0].send(['input',11,frame]);
  await waitUntil(() => clients[2].messages('input').length);
  assert.deepEqual(clients[2].messages('input'),[['input',0,11,frame]]);
});

test('rejects malformed frames, private credential fields and oversized payloads',async t => {
  for (const [index,msg] of [
    ['join','1234'], ['input',1,{protocol:'2',b:0,a:[0,0],q:[],f:0,h:null,r:true}],
    ['input',1,{protocol:2,b:0,a:[0,0],q:[],f:0,h:null,r:true,key:'no'}], ['input',1,{ack:0,base:0,packets:[],key:'bogus'}],
    ['input',1,{ack:0,base:0,packets:['x'.repeat(16384)]}]
  ].entries()) {
    const client = await connect(t,grant(String(5+index),0));
    const closed = new Promise(resolve => client.ws.addEventListener('close',e => resolve(e.code)));
    client.send(msg);
    assert.equal(await closed,JSON.stringify(msg).length>16384?1009:1008);
  }
});

test('route stays fresh on a quiet connection, then a replacement seat can rejoin',async t => {
  const a = await connect(t,grant('8',0));
  const b = await connect(t,grant('8',1));
  await waitUntil(() => a.messages('route').length>=2 && b.messages('probe').length>=2);
  const before = a.messages('offline').length;
  b.ws.close(1000);
  await waitUntil(() => a.messages('offline').length>before);
  const c = await connect(t,grant('8',1));
  await waitUntil(() => c.messages('route').length);
  a.send(['input',1,{packets:[],ack:0,base:0}]);
  await waitUntil(() => c.messages('input').length);
});

test('mixed regions get common candidates without coordinates and can play in each',async t => {
  const party = [
    {country:'JP',continent:'AS',city:'Tokyo'},
    {country:'PL',continent:'EU'},
    {country:'SG',continent:'AS'}
  ];
  const seats=[];
  for (const [i,cf] of party.entries()) seats.push(await connect(t,grant('21',i,3),'/apac/play',cf));
  await waitUntil(()=>seats.every(s=>s.messages('route').length));
  for (const peer of seats) {
    const [,ms,slowest,regions] = peer.messages('route')[0];
    assert(slowest>=ms);
    assert.deepEqual(regions,['apac-ne','apac-se','eeur']);
  }
  for (const hint of ['apac-ne','apac-se','eeur','oc','enam','wnam']) {
    const a = await connect(t,grant('22',0),'/'+hint+'/play');
    const b = await connect(t,grant('22',1),'/'+hint+'/play');
    await waitUntil(()=>b.messages('route').length);
    const data={protocol:2,a:[0,0,0],b:0,q:[],f:0,h:'pan',r:true,go:{rev:3}};
    a.send(['input',1,data]);
    await waitUntil(()=>b.messages('input').length);
    assert.deepEqual(b.messages('input')[0],['input',0,1,data]);
  }
});

test('isolated regional probes need no game ticket and only expose timing',async () => {
  for (const hint of ['apac','weur','apac-ne','apac-se','eeur','oc','enam','wnam']) {
    const r=await service.dispatchFetch(base+'/'+hint+'/ping',{headers:{Origin:origin}});
    assert.equal(r.status,204);
    assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
    assert.equal(r.headers.get('Cache-Control'),'no-store');
  }
  assert.equal((await service.dispatchFetch(base+'/weur/ping',{headers:{Origin:'https://example.org'}})).status,403);
  assert.equal((await service.dispatchFetch(base+'/other/ping',{headers:{Origin:origin}})).status,404);
});

test('seat zero controls the room preference, stale and forged switches do not propagate',async t => {
  const [a,b,c]=await Promise.all([0,1,2].map(i=>connect(t,grant('8a',i,3))));
  await waitUntil(()=>[a,b,c].every(s=>s.messages('route').length));
  for(const s of [a,b,c])assert(s.messages('route')[0][4]>0);
  a.send(['prefer',2,'NEA']);
  a.send(['prefer',1,'EU']);
  a.send(['prefer',3,'auto']);
  await waitUntil(()=>[b,c].every(s=>s.messages('prefer').length>=2));
  for(const s of [b,c])assert.deepEqual(s.messages('prefer'),[['prefer',2,'NEA'],['prefer',3,'auto']]);
  b.send(['prefer',4,'OC']);
  await waitUntil(()=>a.messages('offline').length>0&&b.ws.readyState!==1);
  assert.equal(a.messages('prefer').length,0);
  assert.equal(c.messages('prefer').length,2);
});
