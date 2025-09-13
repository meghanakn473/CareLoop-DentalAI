import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Utility IndexedDB helpers (you can adapt or replace with your own)
const DB_NAME = 'DoctorVoiceDB';
const STORE_NAME = 'audioRecords';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveAudioRecord(record) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.add(record);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllAudioRecords() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function deleteAudioRecord(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

const DoctorVoice = () => {
  const [recording, setRecording] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [transcript, setTranscript] = useState('');
  const [reportData, setReportData] = useState({
    name: '',
    phone: '',
    age: '',
    allergy: '',
    medico: '',
    imageUrls: '',
    toothNumber: '',
    condition: '',
    probingDepths: '',
    plaqueIndex: '',
    calculusIndex: '',
    gingivalIndex: '',
    oralCancer: '',
    prescription: '',
    isAnemic: false,
  });
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Start recording
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioURL(audioUrl);

        // Save offline first
        await saveAudioRecord({
          audioBlob,
          patientId,
          createdAt: new Date(),
          synced: false,
        });
        alert('Recording saved offline.');

        // If online, upload & transcribe immediately
        if (navigator.onLine) {
          await uploadAndTranscribe(audioBlob);
        }
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      alert('Error accessing microphone: ' + err.message);
    }
  };

  // Stop recording
  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    // Upload audio to backend uploads folder
    if (audioChunksRef.current.length > 0 && patientId) {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('patientId', patientId);
      axios.post('http://localhost:5000/api/whisper/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
  };

  // Upload audio to backend for transcription
  const uploadAndTranscribe = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('patientId', patientId);

      const res = await axios.post('http://localhost:5000/api/whisper/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTranscript(res.data.transcript);
      parseTranscript(res.data.transcript);

      // Mark audio as synced and delete from IndexedDB if needed (optional)
      // Here you could fetch all offline audios and delete those synced.
    } catch (error) {
      console.error('Transcription failed:', error);
    }
  };

  // Parse transcript text into structured fields
  const parseTranscript = (text) => {
    // Improved parsing: extract only the value after the field keyword and connector
    const keywordMap = {
      name: [/patient name/, /name/],
      phone: [/phone/, /contact/],
      age: [/age/, /how old/],
      allergy: [/allerg(?:y|ic)/],
      medico: [/medico/],
      imageUrls: [/imageUrls/, /image urls/],
      toothNumber: [/tooth number/, /tooth/],
      condition: [/condition/],
      probingDepths: [/probing depths/],
      plaqueIndex: [/plaque index/],
      calculusIndex: [/calculus index/],
      gingivalIndex: [/gingival index/],
      oralCancer: [/oral cancer/],
      prescription: [/prescription/],
      isAnemic: [/is anemic/, /anemic/],
    };

    // Split transcript into sentences
    const sentences = text.split(/[.\n,]+/);
    const structured = {};
    Object.keys(keywordMap).forEach((field) => {
      if (field === 'isAnemic') {
        structured[field] = false;
      } else {
        structured[field] = '';
      }
    });

    sentences.forEach((sentence) => {
      const lower = sentence.toLowerCase();
      Object.entries(keywordMap).forEach(([field, patterns]) => {
        patterns.forEach((pat) => {
          if (pat.test(lower)) {
            // Extract value after keyword and connector (is, :, =, to, etc.)
            const valueMatch = sentence.match(new RegExp(pat.source + "(?: is|:|=| to)?\s*([a-zA-Z0-9 _-]+)", "i"));
            if (valueMatch && valueMatch[1]) {
              if (field === 'isAnemic') {
                structured[field] = valueMatch[1].toLowerCase().includes('true');
              } else {
                structured[field] = valueMatch[1].trim();
              }
            }
          }
        });
      });
    });
    setReportData((prev) => ({ ...prev, ...structured }));
  };

  // Save structured report to backend
  const saveReport = async () => {
    try {
      await axios.post('/api/report/save', {
        patientId,
        structuredReport: reportData,
      });
      alert('Report saved successfully!');
    } catch (err) {
      alert('Failed to save report: ' + err.message);
    }
  };

  // Generate and download PDF, also upload to backend
  const handleDownloadPDF = async () => {
    const doc = new jsPDF();
    doc.text('Medical Report', 14, 16);

    const rows = Object.entries(reportData).map(([key, value]) => [
      key,
      typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value || 'Not provided'
    ]);

    autoTable(doc, {
      head: [['Field', 'Value']],
      body: rows,
      startY: 20,
    });

    // Fetch QR code for the report link from backend
    let qrCodeDataUrl = null;
    let reportLink = null;
    try {
      const res = await axios.post('/api/report/save', {
        patientId,
        structuredReport: reportData,
      });
      qrCodeDataUrl = res.data.qrCodeDataUrl;
      reportLink = res.data.reportLink;
    } catch (err) {
      alert('Failed to save report or fetch QR: ' + err.message);
    }

    // Add QR code image to PDF if available
    if (qrCodeDataUrl) {
      doc.addImage(qrCodeDataUrl, 'PNG', 14, doc.lastAutoTable.finalY + 10, 50, 50);
      doc.text('Scan QR to view report online', 70, doc.lastAutoTable.finalY + 35);
    }

    const pdfBlob = doc.output('blob');

    const formData = new FormData();
    formData.append('file', pdfBlob, `${patientId}_report.pdf`);
    formData.append('patientId', patientId);

    try {
      await axios.post('/api/report/upload-pdf', formData);
      alert('PDF saved on backend');
    } catch (err) {
      alert('PDF upload error: ' + err.message);
    }

    doc.save(`${patientId}_report.pdf`);
  };


  // Optional: On app load, try syncing unsynced audios when back online
  useEffect(() => {
    const syncOfflineAudios = async () => {
      if (!navigator.onLine) return;

      const records = await getAllAudioRecords();
      for (const rec of records) {
        if (!rec.synced) {
          try {
            await uploadAndTranscribe(rec.audioBlob);
            await deleteAudioRecord(rec.id);
          } catch (e) {
            console.error('Failed syncing offline audio:', e);
          }
        }
      }
    };

    window.addEventListener('online', syncOfflineAudios);
    return () => window.removeEventListener('online', syncOfflineAudios);
  }, []);

  // Allow manual edits in form
  const handleFieldChange = (field, value) => {
    setReportData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Doctor Voice Tool</h2>

      <input
        type="text"
        placeholder="Enter Patient ID"
        value={patientId}
        onChange={(e) => setPatientId(e.target.value)}
        className="border p-2 mb-4 block w-full"
      />

      <button
        onClick={recording ? handleStopRecording : handleStartRecording}
        className={`px-4 py-2 text-white rounded mb-4 ${recording ? 'bg-red-500' : 'bg-green-500'
          }`}
        disabled={!patientId.trim()}
      >
        {recording ? 'Stop Recording' : 'Start Recording'}
      </button>

      {audioURL && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Playback</h3>
          <audio controls src={audioURL} />
        </div>
      )}

      {transcript && (
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2">Transcript</h3>
          <pre className="bg-gray-100 p-3 rounded whitespace-pre-wrap">{transcript}</pre>
        </div>
      )}

      <div className="mb-4">
        <h3 className="text-xl font-semibold mb-2">Structured Report (editable)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(reportData).map(([key, value]) => (
            <div key={key} className="flex flex-col">
              <label className="font-semibold mb-1">{key}</label>
              {typeof value === 'boolean' ? (
                <select
                  value={value ? 'true' : 'false'}
                  onChange={(e) => handleFieldChange(key, e.target.value === 'true')}
                  className="border p-2 rounded"
                >
                  <option value="true">True</option>
                  <option value="false">False</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  className="border p-2 rounded"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={saveReport}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
          disabled={!patientId.trim()}
        >
          Save Report
        </button>

        <button
          onClick={handleDownloadPDF}
          className="px-4 py-2 bg-blue-600 text-white rounded"
          disabled={!patientId.trim()}
        >
          Download Report (PDF)
        </button>
      </div>
    </div>
  );
};

export default DoctorVoice;
