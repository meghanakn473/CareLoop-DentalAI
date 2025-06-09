const mongoose = require('mongoose');

const audioRecordSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  audioFilePath: { type: String, required: true },
  transcript: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AudioRecord', audioRecordSchema);
