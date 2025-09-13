require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const whisperRoutes = require('./routes/whisper'); 
const reportPdfRoutes = require('./routes/reportPdf'); 

const app = express();
app.use(cors());
app.use(express.json());


// Serve public PDF reports
const path = require('path');
app.use('/reports', express.static(path.join(__dirname, 'public', 'reports')));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sankalp';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch((err) => console.error("MongoDB connection error:", err));

app.use('/api/auth', authRoutes);
app.use('/api/whisper', whisperRoutes);  

const reportRoutes = require('./routes/report');
app.use('/api/report', reportRoutes);
app.use('/api/report', reportPdfRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
