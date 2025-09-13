const QRCode = require('qrcode');

// Generate QR code as a data URL (base64 image)
async function generateQRCode(link) {
  try {
    return await QRCode.toDataURL(link);
  } catch (err) {
    throw new Error('QR code generation failed: ' + err.message);
  }
}

module.exports = { generateQRCode };