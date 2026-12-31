import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Disable x-powered-by header
app.disable('x-powered-by');

// Serve config.js with optional environment variable override (publishable anon key only)
app.get('/config.js', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
    const cfg = {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_KEY: process.env.SUPABASE_KEY,
    };
    res.type('application/javascript').send(`window.ZONE_CONFIG = ${JSON.stringify(cfg)};\n`);
    return;
  }
  res.sendFile(path.join(__dirname, 'config.js'));
});

// Explicitly serve only the web app assets so wrapper/config folders are not exposed
app.get('/sw.js', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'sw.js'));
});

app.get(['/', '/index.html'], (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

// SPA fallback for any other non-file GET route
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Zone Finder running at http://${HOST}:${PORT}`);
});
