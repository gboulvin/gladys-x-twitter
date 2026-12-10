// -----------------------------------------------------------------------------
// What the integration remembers between two calls, for the widget and the
// connection checks. In memory only: it is cheap to rebuild at startup.
// -----------------------------------------------------------------------------

export const CONNECTION = {
  UNKNOWN: 'unknown',
  OK: 'ok',
  NOT_CONFIGURED: 'not_configured',
  REJECTED: 'rejected',
  ERROR: 'error',
};

export const state = {
  connection: CONNECTION.UNKNOWN,
  username: null,
  lastPost: null, // { id, at } of the last post published from a scene
};

export function resetState() {
  state.connection = CONNECTION.UNKNOWN;
  state.username = null;
  state.lastPost = null;
}
