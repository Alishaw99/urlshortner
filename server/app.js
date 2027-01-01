const crypto = require('node:crypto');
const express = require('express');
const path = require('node:path');

const SHORT_CODE_BYTES = 5;

function normalizeTarget(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Enter a URL to shorten.');
  }

  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new TypeError('Enter a valid URL including http:// or https://.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new TypeError('Only http:// and https:// URLs are supported.');
  }

  return parsed.toString();
}

function createApp({ urls = new Map(), publicBaseUrl = process.env.PUBLIC_BASE_URL } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/urls', (_req, res) => {
    const recent = [...urls.values()]
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map((entry) => ({ ...entry }));
    res.json({ urls: recent });
  });

  app.post('/api/urls', (req, res) => {
    let target;
    try {
      target = normalizeTarget(req.body?.url);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    let id;
    do {
      id = crypto.randomBytes(SHORT_CODE_BYTES).toString('base64url');
    } while (urls.has(id));

    const base = (publicBaseUrl || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const entry = {
      id,
      shortUrl: `${base}/${id}`,
      url: target,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };
    urls.set(id, entry);
    return res.status(201).json(entry);
  });

  app.get('/:id', (req, res) => {
    const entry = urls.get(req.params.id);
    if (!entry) return res.status(404).send('Short link not found.');

    entry.clicks += 1;
    return res.redirect(302, entry.url);
  });

  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }

    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' });
    }

    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  return app;
}

module.exports = { createApp, normalizeTarget };
