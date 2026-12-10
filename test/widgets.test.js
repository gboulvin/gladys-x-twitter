import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { STATUS_WIDGET, WIDGETS } from '../src/widgets.js';
import { CONNECTION, resetState, state } from '../src/state.js';
import { CONFIG, fakeFetch } from './helpers.js';

beforeEach(resetState);
const widget = WIDGETS[STATUS_WIDGET];

test('the content is rendered exactly as sent, in every connection state', async () => {
  for (const connection of Object.values(CONNECTION)) {
    state.connection = connection;
    assert.deepEqual(validateWidgetContent(await widget.get()), [], connection);
  }
  state.lastPost = { id: '9', at: '2026-01-02T03:04:05.000Z' };
  const content = await widget.get();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.link?.url === 'https://x.com/i/status/9'));
});

test('the check button reruns the connection check and answers a message', async () => {
  const fetchImpl = fakeFetch({
    'GET https://api.x.com/2/users/me': { body: { data: { id: '1', username: 'gladys' } } },
  });
  const gladys = createFakeGladys();
  const content = await widget.get();
  const button = content.components.find((c) => c.type === 'button' && c.action);
  const message = await widget.action(gladys, {
    actionKey: button.action.key,
    config: CONFIG,
    fetchImpl,
  });
  assert.match(message.en, /@gladys/);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config: CONFIG }), /Unknown/);
});
