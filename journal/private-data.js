function assertClean(ok, message) {
  if (!ok) throw new Error(message);
}

const secretName = /^(?:pass(?:word|phrase)|passwd|pwd|apikey|accesstoken|refreshtoken|authtoken|token|privatekey|secret|clientsecret|cvv|cvc|pin|otp|otpcode|verificationcode|securitycode|cardnumber|bankcard(?:number)?|payment(?:credential|proof|token|qr|qrcode)|密码|口令|密钥|银行卡号|验证码|动态口令|支付凭证|付款码|收款码)$/i;
const exposed = /(?:\b(?:sk|pk)_(?:live|test)_[a-z0-9]{12,}|\bsk-[a-z0-9_-]{20,}|\b(?:AIza[\w-]{30,}|(?:gh[pousr]_|github_pat_)[\w]{20,}|AKIA[0-9A-Z]{16})|\bBearer\s+[\w.\-]{12,}|\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:API[ _-]?KEY|password|passphrase|验证码|动态口令|银行卡号|支付凭证|付款码|收款码|密码|口令)\s*[:：=]\s*[^\s，。；、]{4,})/i;
const mediaName = /(?:payment[-_ ]?(?:proof|receipt|qr|credential)|bank[-_ ]?card|otp[-_ ]?code|验证码|支付凭证|付款码|收款码)/i;

function validCard(sequence) {
  const digits = sequence.replace(/\D/g, '');
  if (!/^(?:[2-6])\d{12,18}$/.test(digits) || /^([0-9])\1+$/.test(digits)) return false;
  const checksum = [...digits].reverse().reduce((sum, number, index) => {
    const value = Number(number) * (index % 2 ? 2 : 1);
    return sum + (value > 9 ? value - 9 : value);
  }, 0);
  return checksum % 10 === 0;
}

export function assertNoSecrets(value) {
  if (Array.isArray(value)) {
    value.forEach(assertNoSecrets);
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [name, item] of Object.entries(value)) {
      assertClean(!secretName.test(name.normalize('NFKC').replace(/[\s_-]/g, '')), '数据含凭据字段，请删去后重试');
      assertNoSecrets(item);
    }
    return;
  }
  if (!['string', 'number'].includes(typeof value)) return;
  const text = String(value).normalize('NFKC');
  const matches = text.match(/(?<![a-zA-Z0-9])(?:\d[ -]?){12,18}\d(?![a-zA-Z0-9])/g) ?? [];
  assertClean(!exposed.test(text) && !(/^[^\n]{1,180}\.(?:png|jpe?g|webp|svg|pdf)$/i.test(text) && mediaName.test(text)) && !matches.some(validCard),
    '检测到疑似凭据、卡号、验证码或支付凭证。请从源记录和素材中移除');
}
