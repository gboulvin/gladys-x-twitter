// -----------------------------------------------------------------------------
// Minimal X API v2 client: post, delete, upload an image, check the account.
//
// X signs user-context requests with OAuth 1.0a (HMAC-SHA1): implemented here
// with node:crypto, so the SDK stays the only runtime dependency. Tokens and
// secrets are never logged and never put in an error message.
// -----------------------------------------------------------------------------

import { createHmac, randomBytes } from 'node:crypto';

export const API_BASE = 'https://api.x.com/2';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const REQUEST_TIMEOUT_MS = 20_000;

/** Error carrying the HTTP status, so callers can tell "rejected" from "down". */
export class XApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'XApiError';
    this.status = status;
  }
}

// RFC 3986 percent-encoding, as OAuth 1.0a requires.
const encode = (value) =>
  encodeURIComponent(value).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );

/**
 * Build the OAuth 1.0a `Authorization` header. Only the oauth_* parameters
 * are signed: the requests below carry a JSON or multipart body and no query
 * string, which the spec leaves out of the signature base.
 */
export function buildAuthorization(method, url, config, { nonce, timestamp } = {}) {
  const oauth = {
    oauth_consumer_key: config.api_key,
    oauth_nonce: nonce ?? randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(timestamp ?? Math.floor(Date.now() / 1000)),
    oauth_token: config.access_token,
    oauth_version: '1.0',
  };
  const paramString = Object.keys(oauth)
    .sort()
    .map((key) => `${encode(key)}=${encode(oauth[key])}`)
    .join('&');
  const base = [method.toUpperCase(), encode(url), encode(paramString)].join('&');
  const signingKey = `${encode(config.api_secret)}&${encode(config.access_token_secret)}`;
  const signature = createHmac('sha1', signingKey).update(base).digest('base64');
  const signed = { ...oauth, oauth_signature: signature };
  return `OAuth ${Object.keys(signed)
    .sort()
    .map((key) => `${encode(key)}="${encode(signed[key])}"`)
    .join(', ')}`;
}

// Turn a failed X response into a short, secret-free error.
async function toError(response) {
  let detail = '';
  try {
    const body = await response.json();
    detail = body.detail || body.title || body.errors?.[0]?.message || '';
  } catch {
    // Not JSON: the status alone will do.
  }
  return new XApiError(
    `X API error ${response.status}${detail ? `: ${detail}` : ''}`,
    response.status,
  );
}

/**
 * Create a client bound to the credentials. `fetchImpl` lets the tests run
 * without the network.
 */
export function createXClient(config, { fetchImpl = globalThis.fetch } = {}) {
  async function request(method, path, { json, form } = {}) {
    const url = `${API_BASE}${path}`;
    const headers = { Authorization: buildAuthorization(method, url, config) };
    const init = { method, headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) };
    if (json !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(json);
    } else if (form) {
      init.body = form;
    }
    const response = await fetchImpl(url, init);
    if (!response.ok) {
      throw await toError(response);
    }
    return response.json();
  }

  return {
    /** The authenticated account: `{ id, username }`. */
    async verify() {
      const body = await request('GET', '/users/me');
      return { id: body.data.id, username: body.data.username };
    },

    /** Upload an image, resolve its media id. */
    async uploadImage({ bytes, contentType }) {
      const form = new FormData();
      form.append('media', new Blob([bytes], { type: contentType }), 'image');
      form.append('media_category', 'tweet_image');
      const body = await request('POST', '/media/upload', { form });
      return String(body.data?.id ?? body.media_id_string);
    },

    /** Publish a post, optionally with up to four media ids. */
    async createPost({ text, mediaIds = [] }) {
      const payload = { text };
      if (mediaIds.length > 0) {
        payload.media = { media_ids: mediaIds };
      }
      const body = await request('POST', '/tweets', { json: payload });
      return { id: body.data.id };
    },

    /** Delete one of the account's posts. */
    async deletePost(id) {
      const body = await request('DELETE', `/tweets/${encodeURIComponent(id)}`);
      return Boolean(body.data?.deleted);
    },
  };
}

/**
 * Download the image of a scene action. https only, image types only, 5 MB
 * at most: the URL comes from a scene, so it is checked like user input.
 */
export async function downloadImage(url, { fetchImpl = globalThis.fetch } = {}) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('The image URL is not valid.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('The image URL must start with https://.');
  }
  const response = await fetchImpl(parsed, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`The image could not be downloaded (HTTP ${response.status}).`);
  }
  const contentType = (response.headers.get('content-type') ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (!IMAGE_TYPES.includes(contentType)) {
    throw new Error('The URL is not a JPEG, PNG, GIF or WebP image.');
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new Error('The image is larger than 5 MB.');
  }
  return { bytes, contentType };
}

/** Public URL of a post (X redirects `i/status` to the right account). */
export const postUrl = (id) => `https://x.com/i/status/${id}`;
