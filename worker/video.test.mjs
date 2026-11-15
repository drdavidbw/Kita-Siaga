// node worker/video.test.mjs : uji Range untuk /v/*
import assert from 'node:assert/strict';
import { serveVideo } from './index.js';
const data = new Uint8Array(1000).map((_, i) => i % 251);
const env = { ASSETS: { fetch: async r => new URL(r.url).pathname === '/v/a.mp4' ? new Response(data) : new Response('x', { status: 404 }) } };
const get = (p, range, method = 'GET') => serveVideo(new Request('https://x' + p, { method, headers: range ? { range } : {} }), env);
let r = await get('/v/a.mp4'); assert.equal(r.status, 200); assert.equal(r.headers.get('accept-ranges'), 'bytes'); assert.equal((await r.arrayBuffer()).byteLength, 1000);
r = await get('/v/a.mp4', 'bytes=0-9'); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 0-9/1000'); assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [...data.slice(0, 10)]);
r = await get('/v/a.mp4', 'bytes=990-'); assert.equal(r.headers.get('content-range'), 'bytes 990-999/1000');
r = await get('/v/a.mp4', 'bytes=-100'); assert.equal(r.headers.get('content-range'), 'bytes 900-999/1000');
r = await get('/v/a.mp4', 'bytes=0-99999'); assert.equal(r.headers.get('content-range'), 'bytes 0-999/1000');
r = await get('/v/a.mp4', 'bytes=2000-'); assert.equal(r.status, 416);
r = await get('/v/a.mp4', 'bytes=0-1', 'HEAD'); assert.equal(r.status, 206); assert.equal(r.headers.get('content-length'), '2');
r = await get('/v/zzz.mp4'); assert.equal(r.status, 404);
r = await get('/v/../api/usage'); assert.equal(r.status, 404);
r = await get('/v/a.exe'); assert.equal(r.status, 404);
console.log('video: 10 uji lulus');
