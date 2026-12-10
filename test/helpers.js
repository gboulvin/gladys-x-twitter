// Fake X API: records the requests, answers from a route table. No network.
export function fakeFetch(routes) {
  const calls = [];
  const impl = async (url, init = {}) => {
    const href = String(url);
    const method = init.method ?? 'GET';
    calls.push({ url: href, method, init });
    const handler = routes[`${method} ${href}`];
    if (!handler) {
      throw new Error(`Unexpected request ${method} ${href}`);
    }
    const { status = 200, body = {}, headers = { 'content-type': 'application/json' } } = handler;
    const raw = body instanceof Uint8Array ? body : JSON.stringify(body);
    return new Response(raw, { status, headers });
  };
  impl.calls = calls;
  return impl;
}

export const CONFIG = {
  api_key: 'ck',
  api_secret: 'cs',
  access_token: 'at',
  access_token_secret: 'ats',
};
