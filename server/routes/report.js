
const express = require('express');
const Report = require('../models/Report.js');
const router = express.Router();

// Public endpoint to fetch report by ID
router.get('/:reportId', async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ report });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

router.post('/save', async (req, res) => {
  try {
    const { patientId, structuredReport } = req.body;
    if (!patientId || !structuredReport) {
      return res.status(400).json({ error: 'Missing patientId or report data' });
    }

    const report = new Report({ patientId, structuredReport });
    await report.save();

    // Generate QR code for report link
    const { generateQRCode } = require('../utils/qr');
    const reportLink = `http://192.168.1.28:5173/report/${report._id}`;
    let qrCodeDataUrl;
    try {
      qrCodeDataUrl = await generateQRCode(reportLink);
    } catch (err) {
      console.error('QR code generation error:', err);
      qrCodeDataUrl = null;
    }

    // Generate PDF and save to public/reports
    const fs = require('fs');
    const path = require('path');
    const PDFDocument = require('pdfkit');
    const pdfFileName = `${patientId}_${Date.now()}.pdf`;
    const pdfFilePath = path.join(__dirname, '../public/reports', pdfFileName);
    const pdfPublicUrl = `http://192.168.1.28:5000/reports/${pdfFileName}`;

    // Simple PDF generation (customize as needed)
    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(pdfFilePath));
    doc.fontSize(20).text('Dental Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Patient ID: ${patientId}`);
    doc.text(`Report: ${JSON.stringify(structuredReport, null, 2)}`);
    doc.end();

    // Send SMS with both report link and PDF link
    const { sendSMS } = require('../utils/sms');
    if (structuredReport.phone) {
      // Format phone number to E.164 (assume India if 10 digits and doesn't start with '+')
      let phone = structuredReport.phone.trim();
      if (/^\d{10}$/.test(phone)) {
        phone = '+91' + phone;
      }
      try {
        await sendSMS(phone, `Your dental report is ready. View online: ${reportLink}\nDownload PDF: ${pdfPublicUrl}`);
      } catch (err) {
        console.error('SMS sending error:', err);
      }
    }

    res.json({ message: 'Report saved successfully', report, qrCodeDataUrl, reportLink, pdfPublicUrl });
  } catch (error) {
    console.error('Save report error:', error);
    res.status(500).json({ error: 'Failed to save report' });
  }
});

module.exports = router;
