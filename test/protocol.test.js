// Проверки без телевизора: кадрирование, protobuf и вычисление секрета сопряжения.
// Запуск: npm run build:test && npm run test:protocol
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'build-test');
const { encodeFrame, FrameReader } = require(path.join(dir, 'protocol/framing.js'));
const proto = require(path.join(dir, 'protocol/proto.js'));
const cert = require(path.join(dir, 'protocol/cert.js'));

// 1. Кадрирование: сообщение длиной 300 байт, пришедшее кусками по 7 байт
const payload = new Uint8Array(300).map((_, i) => i & 0xff);
const frame = encodeFrame(payload);
const got = [];
const reader = new FrameReader((f) => got.push(f));
for (let i = 0; i < frame.length; i += 7) reader.push(frame.slice(i, i + 7));
assert.strictEqual(got.length, 1);
assert.deepStrictEqual(Array.from(got[0]), Array.from(payload));
console.log('ok framing');

// 2. Protobuf: нажатие POWER
const msg = proto.RemoteMessage.create({ remote_key_inject: { key_code: 26, direction: 3 } });
const back = proto.RemoteMessage.decode(proto.RemoteMessage.encode(msg).finish());
assert.strictEqual(back.remote_key_inject.key_code, 26);
assert.strictEqual(back.remote_key_inject.direction, 3);
console.log('ok remote key protobuf');

// 3. Protobuf: запрос сопряжения (proto2)
const outer = proto.OuterMessage.create({
  protocol_version: 2,
  status: 200,
  pairing_request: { service_name: 'atvremote', client_name: 'SpaceRemote' },
});
const outerBack = proto.OuterMessage.decode(proto.OuterMessage.encode(outer).finish());
assert.strictEqual(outerBack.pairing_request.service_name, 'atvremote');
console.log('ok pairing protobuf');

// 4. Секрет сопряжения: клиентский и "серверный" сертификаты, PIN из примера.
// Результат сверяется с эталонной формулой на Python в test/secret_check.py.
const client = cert.generateCredentials();
const server = cert.generateCredentials();
const serverDer = Buffer.from(server.certPem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, ''), 'base64');
const pin = 'A1B2C3';
const secret = cert.computeSecret(
  cert.publicParamsFromPem(client.certPem),
  cert.publicParamsFromDer(new Uint8Array(serverDer)),
  pin,
);
assert.strictEqual(secret.length, 32);
fs.writeFileSync(
  path.join(require('os').tmpdir(), 'spaceremote-vector.json'),
  JSON.stringify({ client: client.certPem, server: server.certPem, pin, secret: Buffer.from(secret).toString('hex') }),
);
console.log('ok secret computed, vector written to the temp dir');

// 5. Печать по сетке: путь на примере сетки из 7 колонок
{
  const g = require(path.join(dir, 'keyboard/gridTyper.js'));
  const grid = g.buildGrid(g.GRID_CHARS.en, 7);
  const t = g.findChar(grid, 'k'); // 11-я буква: ряд 1, колонка 3
  assert.deepStrictEqual(t, { r: 1, c: 3 });
  const { keys, end } = g.pathTo(grid, { r: 0, c: 0 }, t);
  assert.deepStrictEqual(keys, [20, 22, 22, 22, 23]); // вниз, 3 вправо, OK
  assert.deepStrictEqual(end, t);
  console.log('ok grid path');
}
