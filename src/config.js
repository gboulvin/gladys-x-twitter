// -----------------------------------------------------------------------------
// Integration configuration: the four credentials of an X developer app
// (OAuth 1.0a user context), filled in by the user from the manifest
// `config_schema`. Normalized here so the rest of the code never sees
// `undefined` or stray whitespace from a copy-paste.
// -----------------------------------------------------------------------------

export const CREDENTIAL_KEYS = ['api_key', 'api_secret', 'access_token', 'access_token_secret'];

// Secrets have no meaningful default: an empty string means "not configured".
export const DEFAULT_CONFIG = {
  api_key: '',
  api_secret: '',
  access_token: '',
  access_token_secret: '',
};

/**
 * Merge the user config with the defaults and trim the credentials.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const config = { ...DEFAULT_CONFIG };
  for (const key of CREDENTIAL_KEYS) {
    config[key] = String(raw[key] ?? '').trim();
  }
  return config;
}

/** True when the four credentials are filled in. */
export function hasCredentials(config) {
  return CREDENTIAL_KEYS.every((key) => config[key] !== '');
}
