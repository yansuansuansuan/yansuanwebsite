#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { gzipSync, gunzipSync } from 'node:zlib';
import { Writable } from 'node:stream';
import { readFile, readdir, realpath, mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, isAbsolute, sep } from 'node:path';
import { invariant, localImage, mimeFor, OPAQUE_ID, validatePacket, VERSION } from '../journal/external-schema.js';
import { validateIndex } from '../journal/external.js';
import { checkImage } from '../journal/media.js';
import { changePassword, decodeJson, encodeJson, importRecipient, initializeKey, newId, seal, unlockKey, unseal } from '../journal/vault-crypto.js';

const site = process.cwd();
const data = join(site, 'journal-data');
const vault = join(data, 'vault');
const keyPath = join(vault, 'key.json');
const indexPath = join(vault, 'index.json');
const configPath = join(data, 'config.json');
async function json(file) {
  const contents = await readFile(file, 'utf8');
  try { return JSON.parse(contents); }
  catch { throw new Error('JSON 文件格式无效'); }
}
function outside(file) {
  const difference = relative(site, resolve(file));
  return isAbsolute(difference) || difference === '..' || difference.startsWith('..' + sep);
}

async function save(file, value) {
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${newId()}.tmp`;
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  await rename(temporary, file);
}

async function passwords(...labels) {
  invariant(process.stdin.isTTY, '密钥管理需在加密操作人的本机终端中进行');
  const silent = new Writable({ write(_value, _encoding, done) { done(); } });
  const terminal = createInterface({ input: process.stdin, output: silent, terminal: true });
  try {
    const values = [];
    for (const label of labels) {
      process.stderr.write(label + ' ');
      values.push(await terminal.question(''));
      process.stderr.write('\n');
    }
    return values;
  } finally {
    terminal.close();
  }
}

async function readImage(root, name) {
  invariant(localImage(name), '素材路径无效');
  const file = await realpath(resolve(root, name));
  const local = relative(await realpath(root), file);
  invariant(!isAbsolute(local) && !local.startsWith('..'), '素材文件超出来源目录');
  const image = await readFile(file);
  checkImage(image, mimeFor(name));
  return image;
}

async function pack(packet, sourceRoot, keys, slot) {
  const checked = validatePacket(packet, 'source');
  const recipient = await importRecipient(keys);
  const index = await json(indexPath);
  validateIndex(index);
  if (slot) invariant(OPAQUE_ID.test(slot) && Object.hasOwn(index.entries, slot), '无法替换：回执中的 slot 不在索引内');
  slot ??= newId();
  const assets = {};
  const stagedMedia = [];
  for (const [name, path] of Object.entries(checked.assets)) {
    const id = newId();
    const mime = mimeFor(path);
    const image = await readImage(sourceRoot, path);
    stagedMedia.push(await seal(image, recipient, keys.keyId, 'asset', id));
    assets[name] = { id, mime };
  }
  const sealedPacket = validatePacket({ ...checked, assets }, 'vault');
  const revision = newId();
  const compressed = gzipSync(encodeJson(sealedPacket));
  const sealed = { ...await seal(compressed, recipient, keys.keyId, 'entry', revision), compression: 'gzip' };
  // Publish objects first and the index last. Commit and push as one revision.
  for (const envelope of stagedMedia) await save(join(vault, 'media', `${envelope.id}.json`), envelope);
  await save(join(vault, 'entries', `${revision}.json`), sealed);
  index.entries[slot] = revision;
  await save(indexPath, index);
  return { slot, revision };
}

async function verifyVault(keys, key) {
  const entries = validateIndex(await json(indexPath));
  const owners = new Set();
  const assets = new Set();
  for (const [, revision] of entries) {
    const envelope = await json(join(vault, 'entries', `${revision}.json`));
    const sealed = new Uint8Array(await unseal(envelope, key, keys.keyId, 'entry', revision));
    const plaintext = envelope.compression === 'gzip' ? gunzipSync(sealed) : sealed;
    const packet = validatePacket(decodeJson(plaintext), 'vault');
    if (plaintext !== sealed) sealed.fill(0);
    invariant(!owners.has(packet.owner), '存在重复日期或总结，更新时请复用原 slot');
    owners.add(packet.owner);
    for (const asset of Object.values(packet.assets)) {
      if (assets.has(asset.id)) continue;
      const envelope = await json(join(vault, 'media', `${asset.id}.json`));
      const image = new Uint8Array(await unseal(envelope, key, keys.keyId, 'asset', asset.id));
      checkImage(image, asset.mime);
      image.fill(0);
      assets.add(asset.id);
    }
  }
  return { entries: entries.length, assets: assets.size };
}

async function listFiles(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === '.gitkeep') continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await listFiles(file));
    else result.push(file);
  }
  return result;
}

async function assertNoPlaintext() {
  const files = [...await listFiles(join(data, 'public')), ...await listFiles(join(site, 'journal-media', 'public'))];
  invariant(files.length === 0, '公开测试路径中仍有文件，请先从仓库移出并离线保管');
}

async function activate(keys) {
  await assertNoPlaintext();
  const config = await json(configPath);
  invariant(config.mode === 'vault-pending' || (config.mode === 'vault' && config.keyId === keys.keyId),
    '站点已使用另一把密钥，请使用原来的备份');
  // The key file and the activation switch are committed with the index.
  await importRecipient(keys);
  await save(keyPath, keys);
  await save(configPath, { version: VERSION, mode: 'vault', keyId: keys.keyId });
}

async function main([command, first, second, third]) {
  if (command === 'init') {
    invariant(first && outside(first), '初始化备份路径须在仓库目录之外');
    const [password, confirm] = await passwords('新密码（至少 8 字符）：', '再输入一次：');
    invariant(password === confirm, '两次密码不一致');
    const key = await initializeKey(password);
    await writeFile(first, JSON.stringify(key, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log('已生成密码保护的密钥备份。公钥指纹', key.keyId);
  } else if (command === 'pack') {
    invariant(first, '用法：pack <源数据.json> [slot 或 -] [密钥配置.json]');
    invariant(outside(first), '私人明文源文件须放在仓库目录之外');
    invariant(outside(await realpath(first)), '私人明文源文件须放在仓库目录之外');
    const keys = await json(third ?? keyPath);
    const config = await json(configPath);
    invariant(config.mode !== 'vault' || config.keyId === keys.keyId, '公钥与发布站点不一致');
    const { slot, revision } = await pack(await json(first), dirname(resolve(first)), keys, second === '-' ? undefined : second);
    console.log(JSON.stringify({ slot, revision, keyId: keys.keyId }));
  } else if (command === 'activate') {
    const keys = await json(first ?? keyPath);
    const [password] = await passwords('手帐密码：');
    await verifyVault(keys, await unlockKey(keys, password));
    await activate(keys);
    console.log('站点已在本地切换为加密模式');
  } else if (command === 'verify') {
    const keys = await json(first ?? keyPath);
    const [password] = await passwords('手帐密码：');
    console.log(await verifyVault(keys, await unlockKey(keys, password)));
  } else if (command === 'change-password') {
    const keys = await json(keyPath);
    invariant(second === undefined, '用法：change-password [外部新备份.json]');
    if (first) invariant(outside(first), '备份路径须在仓库目录之外');
    const [password, replacement, confirm] = await passwords('现有密码：', '新密码（至少 8 字符）：', '再输入一次：');
    invariant(replacement === confirm, '两次密码不一致');
    const changed = await changePassword(keys, password, replacement);
    await unlockKey(changed, replacement);
    if (first) await writeFile(first, JSON.stringify(changed, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    await save(keyPath, changed);
    console.log('已更新密码保护的密钥文件');
  } else if (command === 'recover-key') {
    invariant(first, '用法：recover-key <密钥备份.json>');
    const keys = await json(first);
    const config = await json(configPath);
    invariant(config.mode === 'vault' && config.keyId === keys.keyId, '备份不属于当前加密手帐');
    const [password] = await passwords('备份的密码：');
    await verifyVault(keys, await unlockKey(keys, password));
    await save(keyPath, keys);
    console.log('密钥备份已验证并恢复');
  } else {
    console.log('用法：node scripts/journal.mjs init|pack|activate|verify|change-password|recover-key');
    if (command) process.exitCode = 1;
  }
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
