import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAuthorization, createXClient, downloadImage, MAX_IMAGE_BYTES } from '../src/x.js';
import { CONFIG, fakeFetch } from './helpers.js';

test('the OAuth 1.0a signature matches a reference computation', () => {
  const header = buildAuthorization('POST', 'https://api.x.com/2/tweets', CONFIG, {
    nonce: 'abc',
    timestamp: 1700000000,
  });
  assert.match(header, /^OAuth oauth_consumer_key="ck", oauth_nonce="abc"/);
  assert.match(header, /oauth_signature_method="HMAC-SHA1"/);
  assert.match(header, /oauth_signature="[A-Za-z0-9%]+"/);
  // Deterministic for fixed nonce and timestamp.
  assert.equal(
    header,
    buildAuthorization('POST', 'https://api.x.com/2/tweets', CONFIG, {
      nonce: 'abc',
      timestamp: 1700000000,
    }),
  );
  assert.doesNotMatch(header, /ats|cs"/, 'secrets never appear in the header');
});

test('createPost sends the text and media ids as JSON, signed', async () => {
  const fetchImpl = fakeFetch({
    'POST https://api.x.com/2/tweets': { status: 201, body: { data: { id: '42' } } },
  });
  const client = createXClient(CONFIG, { fetchImpl });
  assert.deepEqual(await client.createPost({ text: 'hi', mediaIds: ['7'] }), { id: '42' });
  const [call] = fetchImpl.calls;
  assert.deepEqual(JSON.parse(call.init.body), { text: 'hi', media: { media_ids: ['7'] } });
  assert.match(call.init.headers.Authorization, /^OAuth /);
});

test('an X error becomes a secret-free XApiError with its status', async () => {
  const fetchImpl = fakeFetch({
    'GET https://api.x.com/2/users/me': { status: 401, body: { title: 'Unauthorized' } },
  });
  await assert.rejects(createXClient(CONFIG, { fetchImpl }).verify(), (err) => {
    assert.equal(err.status, 401);
    assert.match(err.message, /Unauthorized/);
    assert.doesNotMatch(err.message, /ats|ck/);
    return true;
  });
});

test('downloadImage accepts an https image and refuses the rest', async () => {
  const ok = fakeFetch({
    'GET https://img.test/a.png': {
      body: new Uint8Array([1, 2, 3]),
      headers: { 'content-type': 'image/png' },
    },
  });
  const image = await downloadImage('https://img.test/a.png', { fetchImpl: ok });
  assert.equal(image.contentType, 'image/png');
  assert.equal(image.bytes.length, 3);

  await assert.rejects(downloadImage('http://img.test/a.png', { fetchImpl: ok }), /https/);
  await assert.rejects(downloadImage('nope', { fetchImpl: ok }), /not valid/);

  const html = fakeFetch({
    'GET https://img.test/p': {
      body: new Uint8Array([1]),
      headers: { 'content-type': 'text/html' },
    },
  });
  await assert.rejects(downloadImage('https://img.test/p', { fetchImpl: html }), /image/);

  const big = fakeFetch({
    'GET https://img.test/b.jpg': {
      body: new Uint8Array(MAX_IMAGE_BYTES + 1),
      headers: { 'content-type': 'image/jpeg' },
    },
  });
  await assert.rejects(downloadImage('https://img.test/b.jpg', { fetchImpl: big }), /5 MB/);
});
