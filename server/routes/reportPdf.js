// backend/routes/reportPdf.js
const express = require('express');
const Report = require('../models/Report.js');
const multer = require('multer');        
const path = require('path');            
const fs = require('fs'); 

const router = express.Router();

const upload = multer({
  dest: 'pdf_reports/',
  limits: { fileSize: 10 * 1024 * 1024 }, // max 10MB
});

router.post('/upload-pdf', upload.single('file'), async (req, res) => {
  try {
    const { patientId } = req.body;
    if (!req.file || !patientId) {
      return res.status(400).json({ error: 'PDF file and patientId required' });
    }

    // Ensure the folder exists (create if not)
    const folderPath = req.file.destination;
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    // Rename the uploaded file to something meaningful, e.g. patientId_timestamp.pdf
    const ext = path.extname(req.file.originalname);
    const newFilename = `${patientId}_${Date.now()}${ext}`;
    const newPath = path.join(folderPath, newFilename);

    fs.renameSync(req.file.path, newPath);

    // You can save the file path or URL in your DB here if needed

    res.json({ message: 'PDF uploaded successfully', fileName: newFilename });
  } catch (error) {
    console.error('PDF upload error:', error);
    res.status(500).json({ error: 'Failed to upload PDF' });
  }
});

module.exports = router;
