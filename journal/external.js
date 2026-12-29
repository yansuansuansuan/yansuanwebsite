import { assetToken, invariant, OPAQUE_ID, siteStock, validatePacket, VERSION } from './external-schema.js?v=video1';
import { decodeJson, unlockKey, unseal } from './vault-crypto.js';
import { checkImage } from './media.js';

export function validateIndex(index) {
  invariant(index?.version === VERSION && index.entries && typeof index.entries === 'object' && !Array.isArray(index.entries), '加密索引格式无效');
  const entries = Object.entries(index.entries);
  invariant(entries.length <= 30000 && entries.every(([id, revision]) => OPAQUE_ID.test(id) && OPAQUE_ID.test(revision)) &&
    new Set(entries.map(([, revision]) => revision)).size === entries.length, '加密索引含无效或重复标识');
  return entries;
}

async function requestJson(path, { latest = false, optional = false } = {}) {
  const url = new URL(path, document.baseURI);
  if (latest) url.searchParams.set('t', Date.now());
  const response = await fetch(url, { cache: latest ? 'no-store' : 'default', credentials: 'same-origin', referrerPolicy: 'no-referrer', redirect: 'error' });
  if (response.status === 404 && optional) return null;
  invariant(response.ok, `读取手帐文件失败（HTTP ${response.status}）`);
  return response.json();
}

// Only the site switch controls which store can be read. An unavailable or
// invalid switch never falls back to plaintext.
export async function readJournalConfig() {
  const config = await requestJson('journal-data/config.json', { latest: true });
  invariant(config?.version === VERSION && ['vault-pending', 'vault', 'plain'].includes(config.mode), '手帐发布配置无效');
  return config;
}
export async function openVault(config, password) {
  const keyConfig = await requestJson('journal-data/vault/key.json', { latest: true });
  invariant(config.keyId === keyConfig.keyId, '站点配置与解锁密钥不匹配');
  const privateKey = await unlockKey(keyConfig, password);
  const entries = validateIndex(await requestJson('journal-data/vault/index.json', { latest: true }));
  const packets = [];
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(entries.length, 6) }, async () => {
    while (cursor < entries.length) {
      const [, id] = entries[cursor++];
      const envelope = await requestJson(`journal-data/vault/entries/${id}.json`);
      const sealed = new Uint8Array(await unseal(envelope, privateKey, config.keyId, 'entry', id));
      let plaintext = sealed;
      if (envelope.compression === 'gzip') {
        invariant(typeof DecompressionStream === 'function', '当前浏览器不支持压缩手帐，请更新浏览器');
        const stream = new Blob([sealed]).stream().pipeThrough(new DecompressionStream('gzip'));
        plaintext = new Uint8Array(await new Response(stream).arrayBuffer());
      }
      const decoded = decodeJson(plaintext);
      if (plaintext !== sealed) plaintext.fill(0);
      sealed.fill(0);
      packets.push(validatePacket(decoded, 'vault'));
    }
  }));
  return { packets, privateKey, keyId: config.keyId };
}

export function createJournalProvider(base, packets, options = {}) {
  const { privateKey, keyId } = options;
  const records = new Map();
  const pages = new Map();
  const references = new Map();
  const imagePromises = new Map();
  const objectUrls = new Set();
  let key = privateKey;
  let closed = false;

  for (const [index, packet] of packets.entries()) {
    invariant(!pages.has(packet.owner), '加密索引包含重复页面归属，请检查替换时使用的上传回执');
    function reference(src) {
      if (!src || siteStock(src)) return src;
      const value = assetToken(src) ? packet.assets[src.slice(1)] : src;
      if (!privateKey) { invariant(typeof value==='string' && (/^journal-media\/ordinary\//.test(value)||siteStock(value)), '普通素材路径无效'); return value; }
      const ref = `dot:${index}:${src}`;
      references.set(ref, value);
      return ref;
    }
    const element = (item) => ({ ...item, src: reference(item.src) });
    const record = packet.record;
    if (record) {
      const calendar = record.calendar;
      records.set(record.date, { ...record, coverImage: reference(record.coverImage), calendar: calendar && {
        ...calendar, src: reference(calendar.src),
        media: calendar.media?.map(element), elements: calendar.elements?.map(element),
      } });
    }
    pages.set(packet.owner, packet.pages.map((page) => ({
      ...page, background: reference(page.background), elements: page.elements.map(element),
    })));
  }

  async function resolveMedia(src) {
    if (closed) throw new Error('手帐已锁定');
    const asset = references.get(src);
    invariant(asset, '找不到手帐素材');
    invariant(key, '解锁后才可读取加密素材');
    const envelope = await requestJson(`journal-data/vault/media/${asset.id}.json`);
    invariant(!closed && key, '手帐已锁定');
    const data = new Uint8Array(await unseal(envelope, key, keyId, 'asset', asset.id));
    const mime = asset.mime;
    invariant(!closed, '手帐已锁定');
    checkImage(data, mime);
    const url = URL.createObjectURL(new Blob([data], { type: mime }));
    data.fill(0);
    objectUrls.add(url);
    return url;
  }

  return {
    ...base,
    audience: privateKey ? 'private' : 'public-sanitized',
    private: Boolean(privateKey),
    getRecord: (date) => records.get(date) ?? null,
    getPageLayouts: (id) => pages.get(id) ?? [],
    resolveImage(src) {
      if (!src.startsWith('dot:')) return src;
      if (!imagePromises.has(src)) imagePromises.set(src, resolveMedia(src));
      return imagePromises.get(src);
    },
    dispose() {
      closed = true;
      key = null;
      pages.clear();
      records.clear();
      references.clear();
      imagePromises.clear();
      for (const url of objectUrls) URL.revokeObjectURL(url);
      objectUrls.clear();
    },
  };
}

// Ordinary journals are explicitly approved for plain publication. Never fall back to legacy encrypted data.
export async function openPlain() {
  const index = await requestJson('journal-data/ordinary/index.json', {latest:true});
  invariant(index?.version===VERSION && Array.isArray(index.entries) && index.entries.length<=30000 &&
    new Set(index.entries).size===index.entries.length && index.entries.every(x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}\.json$/.test(x)), '普通日记索引无效');
  const packets=await Promise.all(index.entries.map(async name=>{
    const packet=validatePacket(await requestJson('journal-data/ordinary/entries/'+name, {latest:true}),'ordinary');
    invariant(packet.record?.fictional!==true,'虚构样张不能进入真实日记索引');
    for(const path of Object.values(packet.assets)) invariant(/^journal-media\/ordinary\//.test(path)||siteStock(path),'普通素材路径无效');
    return packet;
  }));
  return {packets};
}

