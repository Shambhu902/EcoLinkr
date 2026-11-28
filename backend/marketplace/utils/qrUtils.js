const crypto = require('crypto');
const QRCode = require('qrcode');

function generateQrToken() {
  return crypto.randomBytes(16).toString('hex');
}

async function generateQrDataUrl(payload) {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return QRCode.toDataURL(serialized, {
    color: {
      dark: '#0B0B0C',
      light: '#FFFFFF',
    },
    width: 280,
    margin: 2,
    errorCorrectionLevel: 'H',
  });
}

function verifyQrToken(expectedToken, providedToken) {
  if (!expectedToken || !providedToken) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expectedToken), Buffer.from(providedToken));
  } catch (e) {
    return expectedToken === providedToken;
  }
}

module.exports = {
  generateQrToken,
  generateQrDataUrl,
  verifyQrToken,
};
