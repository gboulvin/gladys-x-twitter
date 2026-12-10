import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetState, state } from '../src/state.js';
import { CONFIG, fakeFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputKeys = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

beforeEach(resetState);

test('publish_post publishes a text post and returns the declared outputs', async () => {
  const fetchImpl = fakeFetch({
    'POST https://api.x.com/2/tweets': { status: 201, body: { data: { id: '123' } } },
  });
  const outputs = await SCENE_ACTIONS.publish_post(createFakeGladys(), {
    fields: { text: ' Hello ' },
    config: CONFIG,
    fetchImpl,
  });
  assert.deepEqual(outputs, { post_id: '123', post_url: 'https://x.com/i/status/123' });
  assert.deepEqual(Object.keys(outputs), outputKeys('publish_post'));
  assert.deepEqual(JSON.parse(fetchImpl.calls[0].init.body), { text: 'Hello' });
  assert.equal(state.lastPost.id, '123');
});

test('publish_post uploads the image first and attaches its media id', async () => {
  const fetchImpl = fakeFetch({
    'GET https://img.test/a.jpg': {
      body: new Uint8Array([1, 2]),
      headers: { 'content-type': 'image/jpeg' },
    },
    'POST https://api.x.com/2/media/upload': { body: { data: { id: '99' } } },
    'POST https://api.x.com/2/tweets': { status: 201, body: { data: { id: '5' } } },
  });
  await SCENE_ACTIONS.publish_post(createFakeGladys(), {
    fields: { text: 'photo', image_url: 'https://img.test/a.jpg' },
    config: CONFIG,
    fetchImpl,
  });
  assert.deepEqual(
    fetchImpl.calls.map((c) => c.method + ' ' + c.url),
    [
      'GET https://img.test/a.jpg',
      'POST https://api.x.com/2/media/upload',
      'POST https://api.x.com/2/tweets',
    ],
  );
  assert.deepEqual(JSON.parse(fetchImpl.calls[2].init.body).media, { media_ids: ['99'] });
});

test('publish_post fails without credentials or text, before any request', async () => {
  const fetchImpl = fakeFetch({});
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.publish_post(gladys, {
      fields: { text: 'x' },
      config: { ...CONFIG, api_key: '' },
      fetchImpl,
    }),
    /credentials/,
  );
  await assert.rejects(
    SCENE_ACTIONS.publish_post(gladys, { fields: { text: '  ' }, config: CONFIG, fetchImpl }),
    /empty/,
  );
  assert.equal(fetchImpl.calls.length, 0);
});

test('delete_post deletes by id and clears the remembered last post', async () => {
  state.lastPost = { id: '77', at: new Date().toISOString() };
  const fetchImpl = fakeFetch({
    'DELETE https://api.x.com/2/tweets/77': { body: { data: { deleted: true } } },
  });
  const outputs = await SCENE_ACTIONS.delete_post(createFakeGladys(), {
    fields: { post_id: '77' },
    config: CONFIG,
    fetchImpl,
  });
  assert.deepEqual(outputs, { deleted: true });
  assert.equal(state.lastPost, null);
  await assert.rejects(
    SCENE_ACTIONS.delete_post(createFakeGladys(), {
      fields: { post_id: '../x' },
      config: CONFIG,
      fetchImpl,
    }),
    /number/,
  );
});
