// backend/models/Report.js
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  structuredReport: {
    name: String,
    phone: String,
    age: String,
    allergy: String,
    medico: String,
    imageUrls: String,
    toothNumber: String,
    condition: String,
    probingDepths: String,
    plaqueIndex: String,
    calculusIndex: String,
    gingivalIndex: String,
    oralCancer: String,
    prescription: String,
    isAnemic: Boolean,
  },
  createdAt: { type: Date, default: Date.now },
});

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;

