import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { checkConnection, CREDENTIALS_REJECTED_TRIGGER } from '../src/connection.js';
import { CONNECTION, resetState, state } from '../src/state.js';
import { normalizeConfig } from '../src/config.js';
import { CONFIG, fakeFetch } from './helpers.js';

beforeEach(resetState);

const ME = 'GET https://api.x.com/2/users/me';

test('valid credentials: connected, account remembered, no trigger', async () => {
  const gladys = createFakeGladys();
  const fetchImpl = fakeFetch({ [ME]: { body: { data: { id: '1', username: 'gladys' } } } });
  const { connection, message } = await checkConnection(gladys, CONFIG, { fetchImpl });
  assert.equal(connection, CONNECTION.OK);
  assert.equal(state.username, 'gladys');
  assert.match(message.fr, /@gladys/);
  assert.equal(gladys.fake.connectionStatuses.at(-1).connected, true);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('rejected credentials fire credentials_rejected once, not on every check', async () => {
  const gladys = createFakeGladys();
  const fetchImpl = fakeFetch({ [ME]: { status: 401, body: { title: 'Unauthorized' } } });
  await checkConnection(gladys, CONFIG, { fetchImpl });
  await checkConnection(gladys, CONFIG, { fetchImpl });
  assert.equal(state.connection, CONNECTION.REJECTED);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, CREDENTIALS_REJECTED_TRIGGER);
  assert.match(gladys.fake.sceneEvents[0].data.reason, /401/);
});

test('missing credentials and X outages are reported without the trigger', async () => {
  const gladys = createFakeGladys();
  const none = await checkConnection(gladys, normalizeConfig(), { fetchImpl: fakeFetch({}) });
  assert.equal(none.connection, CONNECTION.NOT_CONFIGURED);
  const down = await checkConnection(gladys, CONFIG, {
    fetchImpl: fakeFetch({ [ME]: { status: 503, body: {} } }),
  });
  assert.equal(down.connection, CONNECTION.ERROR);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});
