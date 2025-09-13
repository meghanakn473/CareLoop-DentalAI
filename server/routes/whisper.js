const express = require('express');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');
require('dotenv').config();

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

//add assembly api key here
const ASSEMBLYAI_API_KEY = 'd9ae2d2670ef4c6bb6147815d0d6d7d7';
const ASSEMBLYAI_UPLOAD_URL = 'https://api.assemblyai.com/v2/upload';
const ASSEMBLYAI_TRANSCRIPT_URL = 'https://api.assemblyai.com/v2/transcript';

router.post('/transcribe', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file uploaded' });
  }

  try {
    const audioPath = req.file.path;
    const audioStream = fs.createReadStream(audioPath);

    // Upload audio to AssemblyAI
    const uploadRes = await axios.post(ASSEMBLYAI_UPLOAD_URL, audioStream, {
      headers: {
        authorization: ASSEMBLYAI_API_KEY,
        'Transfer-Encoding': 'chunked',
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    const audioUrl = uploadRes.data.upload_url;

    // Request transcription with auto language detection and translation to English
    // Request transcription (no translation, no language detection)
    const transcriptRes = await axios.post(ASSEMBLYAI_TRANSCRIPT_URL, {
      audio_url: audioUrl
    }, {
      headers: {
        authorization: ASSEMBLYAI_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    const transcriptId = transcriptRes.data.id;

    // Poll until transcription is done
    const pollTranscription = async () => {
      const resPoll = await axios.get(`${ASSEMBLYAI_TRANSCRIPT_URL}/${transcriptId}`, {
        headers: { authorization: ASSEMBLYAI_API_KEY },
      });

      if (resPoll.data.status === 'completed') {
        fs.unlinkSync(audioPath); // cleanup
        return resPoll.data.text;
      } else if (resPoll.data.status === 'error') {
        fs.unlinkSync(audioPath);
        throw new Error('Transcription failed: ' + resPoll.data.error);
      } else {
        await new Promise(r => setTimeout(r, 3000));
        return pollTranscription();
      }
    };

    const transcript = await pollTranscription();
    res.json({ transcript });

  } catch (err) {
    console.error('Transcription error:', err.response?.data || err.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Server error during transcription' });
  }
});

module.exports = router;
