require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const habitsRouter = require('./routes/habits');
const journalMoodsRouter = require('./routes/journalMoods');

const app = express();
const PORT = process.env.PORT || 3000;

// Standard Middlewares
app.use(cors());
app.use(express.json());

// Minimal Request Logger (clean console logging)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Serve Frontend Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Mount API Routes
app.use('/api/habits', habitsRouter);
app.use('/api', journalMoodsRouter);

// Centralized Error Handler (Decoupled & Centralized Logic)
app.use((err, req, res, next) => {
  console.error('Unhandled error occurred:', err);
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ error: message });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
