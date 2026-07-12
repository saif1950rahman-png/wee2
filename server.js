/* ==========================================================================
   Ember & Oak — server.js
   Local / traditional-host entry point (Node/Render/Railway/VPS).
   Serves the static frontend from /public and mounts the shared API router
   from lib/routes.js at /api. On Netlify, this file is NOT used — Netlify
   runs netlify/functions/api.js instead (see README → "Deploying to Netlify").
   ========================================================================== */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

require('./lib/firebase');           // initializes Firebase Admin (throws with a clear message if misconfigured)
const apiRouter = require('./lib/routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));
app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`🔥 Ember & Oak server running at http://localhost:${PORT}`);
});
