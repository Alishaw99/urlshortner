const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { createApp } = require('../server/app');

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('creates a short URL for a valid HTTP URL', async () => {
  const response = await fetch(`${baseUrl}/api/urls`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.com/a?b=1' }),
  });
  const link = await response.json();

  assert.equal(response.status, 201);
  assert.equal(link.url, 'https://example.com/a?b=1');
  assert.ok(link.id);
  assert.equal(link.clicks, 0);
  assert.ok(link.shortUrl);
});

test('rejects invalid and non-HTTP URLs', async () => {
  for (const url of ['not a URL', 'javascript:alert(1)']) {
    const response = await fetch(`${baseUrl}/api/urls`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    assert.equal(response.status, 400);
  }
});

test('returns 404 for an unknown short code', async () => {
  const response = await fetch(`${baseUrl}/does-not-exist`, { redirect: 'manual' });
  assert.equal(response.status, 404);
});

test('redirects to the destination and increments its click count', async () => {
  const createResponse = await fetch(`${baseUrl}/api/urls`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.org/target' }),
  });
  const link = await createResponse.json();

  const redirectResponse = await fetch(`${baseUrl}/${link.id}`, { redirect: 'manual' });
  assert.equal(redirectResponse.status, 302);
  assert.equal(redirectResponse.headers.get('location'), 'https://example.org/target');

  const listResponse = await fetch(`${baseUrl}/api/urls`);
  const { urls } = await listResponse.json();
  assert.equal(urls.find((item) => item.id === link.id).clicks, 1);
});
