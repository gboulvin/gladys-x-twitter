// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`): publish and delete a post.
//
// `fields` arrive resolved by the core (variables substituted, defaults
// applied). Throwing fails this action only; the scene logs it and goes on,
// so the outputs let the scene author branch on the result.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { createXClient, downloadImage, postUrl } from './x.js';
import { state } from './state.js';

const logger = createLogger({ name: 'scenes' });

function requireCredentials(config) {
  if (!hasCredentials(config)) {
    throw new Error('X credentials are not configured: fill them in the integration settings.');
  }
}

export const SCENE_ACTIONS = {
  async publish_post(gladys, { fields, config, fetchImpl }) {
    requireCredentials(config);
    const text = String(fields.text ?? '').trim();
    if (!text) {
      throw new Error('The text of the post is empty.');
    }
    const client = createXClient(config, { fetchImpl });
    const mediaIds = [];
    if (fields.image_url) {
      const image = await downloadImage(String(fields.image_url).trim(), { fetchImpl });
      mediaIds.push(await client.uploadImage(image));
    }
    const { id } = await client.createPost({ text, mediaIds });
    state.lastPost = { id, at: new Date().toISOString() };
    logger.info(`Scene action publish_post -> post ${id}`);
    return { post_id: id, post_url: postUrl(id) };
  },

  async delete_post(gladys, { fields, config, fetchImpl }) {
    requireCredentials(config);
    const id = String(fields.post_id ?? '').trim();
    if (!/^\d+$/.test(id)) {
      throw new Error('The post id must be a number.');
    }
    const deleted = await createXClient(config, { fetchImpl }).deletePost(id);
    if (deleted && state.lastPost?.id === id) {
      state.lastPost = null;
    }
    logger.info(`Scene action delete_post -> ${id}: ${deleted}`);
    return { deleted };
  },
};
