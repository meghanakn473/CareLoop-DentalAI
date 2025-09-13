const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

async function sendSMS(to, body) {
  try {
    await client.messages.create({
      body,
      from: fromNumber,
      to
    });
  } catch (err) {
    throw new Error('SMS sending failed: ' + err.message);
  }
}

module.exports = { sendSMS };