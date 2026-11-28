const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
  generateQrToken,
  generateQrDataUrl,
  verifyQrToken,
} = require('../../backend/marketplace/utils/qrUtils');

describe('Unit Tests: Handover QR Token Generation & Cryptographic Verification', () => {
  it('generates a 32-character hexadecimal cryptographic token', () => {
    const token = generateQrToken();
    assert.strictEqual(typeof token, 'string');
    assert.strictEqual(token.length, 32);
    assert.match(token, /^[0-9a-f]{32}$/);
  });

  it('generates statistically unique tokens on subsequent calls', () => {
    const tokens = new Set();
    for (let i = 0; i < 50; i++) {
      tokens.add(generateQrToken());
    }
    assert.strictEqual(tokens.size, 50);
  });

  it('verifies matching cryptographic tokens successfully', () => {
    const token = generateQrToken();
    const verified = verifyQrToken(token, token);
    assert.strictEqual(verified, true);
  });

  it('rejects mismatched tokens securely using timing-safe comparison', () => {
    const tokenA = generateQrToken();
    const tokenB = generateQrToken();
    const verified = verifyQrToken(tokenA, tokenB);
    assert.strictEqual(verified, false);
  });

  it('handles null, undefined, or empty tokens safely without crashing', () => {
    assert.strictEqual(verifyQrToken(null, 'abc'), false);
    assert.strictEqual(verifyQrToken('abc', undefined), false);
    assert.strictEqual(verifyQrToken('', ''), false);
    assert.strictEqual(verifyQrToken(undefined, undefined), false);
  });

  it('generates a valid Base64 Data URL for QR payload', async () => {
    const payload = {
      txn: 'TXN-20261128-ABCDEF',
      token: generateQrToken(),
      amount: 4500,
    };
    const dataUrl = await generateQrDataUrl(payload);
    assert.strictEqual(typeof dataUrl, 'string');
    assert.ok(dataUrl.startsWith('data:image/png;base64,'));
  });
});
