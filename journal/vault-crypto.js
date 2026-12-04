import { invariant, OPAQUE_ID, VERSION } from './external-schema.js';

const subtle = globalThis.crypto.subtle;
const utf8 = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const ITERATIONS = 600_000;
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
const AES = 'AES-GCM';
const random = (length) => crypto.getRandomValues(new Uint8Array(length));
const hex = (data) => Array.from(new Uint8Array(data), (byte) => byte.toString(16).padStart(2, '0')).join('');
export const newId = () => hex(random(16));
export const encodeJson = (data) => utf8.encode(JSON.stringify(data));
export const decodeJson = (data) => JSON.parse(decoder.decode(data));

function base64(data) {
  const bytes = new Uint8Array(data);
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
  return btoa(chunks.join(''));
}
function bytes(value, max = 32_000_000) {
  invariant(typeof value === 'string' && value.length <= Math.ceil(max / 3) * 4 &&
    /^[a-zA-Z0-9+/]*={0,2}$/.test(value), '加密数据的编码无效');
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}
const context = (purpose, keyId, id = '') => utf8.encode(`yansuan-journal/v1/${purpose}/${keyId}/${id}`);

async function passwordKey(password, salt, usages) {
  const secret = utf8.encode(password);
  try {
    const key = await subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
      key, { name: AES, length: 256 }, false, usages);
  } finally {
    secret.fill(0);
  }
}

async function fingerprint(spki) {
  return hex(await subtle.digest('SHA-256', spki));
}
export function checkKeyConfig(config) {
  invariant(config?.version === VERSION && /^[a-f0-9]{64}$/.test(config.keyId ?? '') &&
    typeof config.publicKey === 'string' && config.privateKey?.kdf === 'PBKDF2-SHA-256' &&
    config.privateKey?.iterations === ITERATIONS, '密钥配置无效');
}
export async function importRecipient(config) {
  checkKeyConfig(config);
  const data = bytes(config.publicKey, 1024);
  invariant(await fingerprint(data) === config.keyId, '加密公钥指纹不匹配');
  const key = await subtle.importKey('spki', data, RSA, false, ['encrypt']);
  invariant(key.algorithm.modulusLength === 3072, '公钥长度无效');
  return key;
}
async function protect(secret, password, keyId) {
  invariant(typeof password === 'string' && [...password].length >= 16, '密码至少需要 16 个字符');
  const salt = random(16);
  const iv = random(12);
  const key = await passwordKey(password, salt, ['encrypt']);
  const data = await subtle.encrypt({ name: AES, iv, additionalData: context('password', keyId) }, key, secret);
  return { kdf: 'PBKDF2-SHA-256', iterations: ITERATIONS, salt: base64(salt), iv: base64(iv), data: base64(data) };
}
export async function initializeKey(password) {
  invariant(typeof password === 'string' && [...password].length >= 16, '密码至少需要 16 个字符');
  const pair = await subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) },
    true, ['encrypt', 'decrypt']);
  const publicBytes = await subtle.exportKey('spki', pair.publicKey);
  const secret = new Uint8Array(await subtle.exportKey('pkcs8', pair.privateKey));
  const keyId = await fingerprint(publicBytes);
  try {
    return { version: VERSION, keyId, publicKey: base64(publicBytes), privateKey: await protect(secret, password, keyId) };
  } finally {
    secret.fill(0);
  }
}
async function unprotect(config, password) {
  checkKeyConfig(config);
  const salt = bytes(config.privateKey.salt, 16);
  const iv = bytes(config.privateKey.iv, 12);
  invariant(salt.length === 16 && iv.length === 12, '密码保护参数无效');
  const key = await passwordKey(password, salt, ['decrypt']);
  return new Uint8Array(await subtle.decrypt({ name: AES, iv, additionalData: context('password', config.keyId) },
    key, bytes(config.privateKey.data, 4096)));
}
export async function unlockKey(config, password) {
  const recipient = await importRecipient(config);
  const secret = await unprotect(config, password);
  try {
    const key = await subtle.importKey('pkcs8', secret, RSA, false, ['decrypt']);
    const challenge = random(24);
    const sealed = await subtle.encrypt(RSA, recipient, challenge);
    const received = await subtle.decrypt(RSA, key, sealed);
    invariant(hex(received) === hex(challenge), '密钥备份与公钥不匹配');
    return key;
  } finally {
    secret.fill(0);
  }
}
export async function changePassword(config, current, replacement) {
  const secret = await unprotect(config, current);
  try {
    return { ...config, privateKey: await protect(secret, replacement, config.keyId) };
  } finally {
    secret.fill(0);
  }
}

export async function seal(data, recipient, keyId, kind, id) {
  invariant(OPAQUE_ID.test(id) && ['entry', 'asset'].includes(kind), '加密对象标识无效');
  const iv = random(12);
  const rawKey = random(32);
  try {
    const key = await subtle.importKey('raw', rawKey, AES, false, ['encrypt']);
    const [wrapped, cipher] = await Promise.all([
      subtle.encrypt(RSA, recipient, rawKey),
      subtle.encrypt({ name: AES, iv, additionalData: context(kind, keyId, id) }, key, data),
    ]);
    return { version: VERSION, keyId, kind, id, wrapped: base64(wrapped), iv: base64(iv), data: base64(cipher) };
  } finally {
    rawKey.fill(0);
  }
}
export async function unseal(envelope, privateKey, keyId, kind, id) {
  invariant(envelope?.version === VERSION && envelope.keyId === keyId && envelope.kind === kind && envelope.id === id &&
    OPAQUE_ID.test(id), '加密对象身份不匹配');
  const iv = bytes(envelope.iv, 12);
  const wrapped = bytes(envelope.wrapped, 384);
  invariant(iv.length === 12 && wrapped.length === 384, '加密对象参数无效');
  const rawKey = new Uint8Array(await subtle.decrypt(RSA, privateKey, wrapped));
  try {
    const key = await subtle.importKey('raw', rawKey, AES, false, ['decrypt']);
    return subtle.decrypt({ name: AES, iv, additionalData: context(kind, keyId, id) }, key, bytes(envelope.data));
  } finally {
    rawKey.fill(0);
  }
}
