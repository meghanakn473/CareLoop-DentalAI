// backend/routes/report.js
const express = require('express');
const Report = require('../models/Report.js');

const router = express.Router();

router.post('/save', async (req, res) => {
  try {
    const { patientId, structuredReport } = req.body;
    if (!patientId || !structuredReport) {
      return res.status(400).json({ error: 'Missing patientId or report data' });
    }

    const report = new Report({ patientId, structuredReport });
    await report.save();

    res.json({ message: 'Report saved successfully', report });
  } catch (error) {
    console.error('Save report error:', error);
    res.status(500).json({ error: 'Failed to save report' });
  }
});

module.exports = router;
