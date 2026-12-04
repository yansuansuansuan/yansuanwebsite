import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { validatePacket, validateSvg } from '../journal/external-schema.js';
import { createJournalProvider, validateIndex } from '../journal/external.js';
import { buildBook } from '../journal/model.js';
import { checkImage } from '../journal/media.js';
import { changePassword, decodeJson, encodeJson, importRecipient, initializeKey, newId, seal, unlockKey, unseal } from '../journal/vault-crypto.js';

const photo = (id, src) => ({ id, type: 'photo', x: 90, y: 210, width: 410, height: 337, src, rotation: -7, opacity: .87,
  objectFit: 'cover', clip: [[4, 5], [98, 0], [100, 96], [0, 100]] });
const body = (value) => ({ id: 'body', type: 'text', x: 40, y: 30, width: 512, height: 150, content: value,
  font: 'hand', fontSize: 30, direction: 'vertical-rl', letterSpacing: 2, lineHeight: 1.36, z: 15 });
export const fixture = {
  version: 1, owner: 'day:2026-12-04', pageSize: { width: 600, height: 850 },
  record: {
    id: 'technical-fixture-dec04', date: '2026-12-04', title: '本地自动化测试',
    calendar: { caption: '渲染测试', elements: [body('缩略图'), photo('mini-photo', '@photo')] },
    events: [{ title: '校验', topic: '技术', body: '合成测试，不是用户手帐。' }],
    expenses: [{ amount: '12.00', currency: 'CNY' }],
  },
  assets: { photo: 'local-check.webp' },
  pages: [
    { title: '本地校验一', templateId: 'free', palette: { sheet: '#ffffff' }, elements: [body('原始页面'), photo('main', '@photo')] },
    { id: 'extra', title: '本地校验二', elements: [body('独立续页')] },
  ],
};
const vaultPacket = (data) => ({
  ...data, assets: { photo: { id: 'ab'.repeat(16), mime: 'image/webp' } },
});
const base = { getCover: () => ({ dark: '#333333' }) };

test('external records preserve hand placement, independent calendar and stable continuation IDs', () => {
  const accepted = validatePacket(vaultPacket(fixture), 'vault');
  const provider = createJournalProvider(base, [accepted], { privateKey: {} });
  const book = buildBook(2026, provider);
  const page = book.pages[book.byId.get(fixture.owner)];
  assert.equal(page.elements[0].direction, 'vertical-rl');
  assert.equal(page.elements[1].opacity, .87);
  assert.equal(page.palette.sheet, '#ffffff');
  assert.equal(book.pages[book.byId.get(fixture.owner + ':extra')].title, '本地校验二');
  assert(provider.getRecord('2026-12-04').calendar.elements[1].src.startsWith('dot:'));
  assert(!provider.getRecord('2026-12-05'));
  const updated = structuredClone(fixture);
  updated.pages[0].title = '更新后';
  const reopened = createJournalProvider(base, [validatePacket(vaultPacket(updated), 'vault')], { privateKey: {} });
  assert.equal(reopened.getPageLayouts(fixture.owner)[0].title, '更新后');
  provider.dispose();
  assert.equal(provider.getPageLayouts(fixture.owner).length, 0);
});

test('the private-only gate and renderer reject plaintext mode, unsafe URLs and active SVG', () => {
  assert.throws(() => validatePacket({ ...fixture, owner: 'day:2026-12-05' }, 'dec04-test'));
  for (const src of ['https://invalid.example/icon.svg', 'data:image/svg+xml,<svg/>', '../secret.webp']) {
    assert.throws(() => validatePacket({ ...fixture, assets: { photo: src } }, 'source'));
  }
  assert.throws(() => validateSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(0)</script></svg>'));
  assert.throws(() => validateSvg('<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/photo"/></svg>'));
  assert.throws(() => validateSvg('<svg xmlns="http://www.w3.org/2000/svg"><path onload="alert(0)"/></svg>'));
  assert.doesNotThrow(() => validateSvg('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0L5 5"/></svg>'));
  const injected = structuredClone(fixture);
  injected.pages[0].elements[0].media = [{ src: 'https://invalid.example' }];
  assert.equal(validatePacket(injected, 'source').pages[0].elements[0].media, undefined);
  assert.throws(() => validateIndex({ version: 1, entries: { bad: '../x.json' } }));
});

test('hybrid envelopes require the password, authenticate bytes and support backup and change', async () => {
  const password = 'local fixture passphrase alpha';
  const replacement = 'local fixture passphrase beta';
  const config = await initializeKey(password);
  const backup = JSON.parse(JSON.stringify(config));
  const recipient = await importRecipient(config);
  const revision = newId();
  const media = newId();
  const original = new Uint8Array(await readFile(new URL('./fixtures/dot/fake-photo.webp', import.meta.url)));
  const packet = validatePacket({ ...fixture, assets: { photo: { id: media, mime: 'image/webp' } } }, 'vault');
  const [entry, image] = await Promise.all([
    seal(encodeJson(packet), recipient, config.keyId, 'entry', revision),
    seal(original, recipient, config.keyId, 'asset', media),
  ]);
  assert(!JSON.stringify(entry).includes(fixture.record.date));
  assert(!JSON.stringify(config).includes(password));
  await assert.rejects(unlockKey(config, replacement));
  const key = await unlockKey(backup, password);
  assert.equal(decodeJson(await unseal(entry, key, config.keyId, 'entry', revision)).record.title, fixture.record.title);
  const restored = new Uint8Array(await unseal(image, key, config.keyId, 'asset', media));
  assert.deepEqual(restored, original);
  checkImage(restored, 'image/webp');
  await assert.rejects(unseal(entry, key, config.keyId, 'entry', newId()));
  const tampered = { ...entry, data: (entry.data[0] === 'A' ? 'B' : 'A') + entry.data.slice(1) };
  await assert.rejects(unseal(tampered, key, config.keyId, 'entry', revision));
  const changed = await changePassword(backup, password, replacement);
  assert.equal(changed.keyId, config.keyId);
  await assert.rejects(unlockKey(changed, password));
  assert.equal(decodeJson(await unseal(entry, await unlockKey(changed, replacement), config.keyId, 'entry', revision)).owner, fixture.owner);
});

test('Dot rejects sensitive credentials before encrypting or rendering a packet', () => {
  for (const extra of [
    { password: 'irrelevant fixture' },
    { apiKey: 'irrelevant fixture' },
    { '支付凭证': 'irrelevant fixture' },
    { text: '验证码：123456' },
    { text: 'test card 4111 1111 1111 1111' },
    { text: 'Password: sample-for-test' },
    { text: 'sk-testOnlyFakeIdentifier0000000001' },
    { attachment: 'payment-proof.webp' },
  ]) assert.throws(() => validatePacket({ ...fixture, record: { ...fixture.record, ...extra } }, 'source'), /凭据/);
  const extra = { text: '买茶 12 元，使用零钱付款。' };
  assert.doesNotThrow(() => validatePacket({ ...fixture, record: { ...fixture.record, ...extra } }, 'source'));
});

test('animal art is opt-in and old stored layouts can still be opened', () => {
  const sample = structuredClone(fixture);
  const illustration = { ...sample.pages[0].elements[1], type: 'illustration', id: 'bird', src: 'assets/scene/bird.webp' };
  sample.pages[0].elements.push(illustration);
  assert.throws(() => validatePacket(sample, 'source'), /当天内容证据/);
  assert(!validatePacket(vaultPacket(sample), 'vault').pages[0].elements.some((element) => element.id === 'bird'));
  sample.record.animalContext = [{ name: '鸟', mention: '玄凤' }];
  assert.throws(() => validatePacket(sample, 'source'), /当天内容证据/);
  sample.record.events[0].body += '今天看到玄凤。';
  assert(validatePacket(sample, 'source').pages[0].elements.some((element) => element.id === 'bird'));
  sample.pages[0].elements.push({ ...illustration, id: 'person', src: 'assets/scene/girl.webp' });
  assert.throws(() => validatePacket(sample, 'source'), /房间专用/);
});

test('ordinary pages allow authored figurative decoration without changing vault rules or adding room layers', () => {
  const sample = structuredClone(fixture);
  sample.assets.bunny = 'journal-media/ordinary/dec/bunny.webp';
  const icon = { ...sample.pages[0].elements[1], type:'illustration', id:'bunny', src:'@bunny', animal:'兔' };
  sample.pages[0].elements.push(icon, { ...icon, id:'room-bird', src:'assets/scene/bird.webp' });
  const page = validatePacket(sample,'ordinary').pages[0];
  assert(page.elements.some(({id})=>id==='bunny'));
  assert(!page.elements.some(({id})=>id==='room-bird'));
  assert.throws(()=>validatePacket(sample,'source'), /当天内容证据/);
});
