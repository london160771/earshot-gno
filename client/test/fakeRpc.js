import { vi } from 'vitest';

function encode(text) {
  return Buffer.from(text, 'utf8').toString('base64');
}

function decode(text) {
  return Buffer.from(text ?? '', 'base64').toString('utf8');
}

export function okResponse(text) {
  return { result: { response: { ResponseBase: { Error: null, Data: encode(text), Log: '' } } } };
}

export function errorResponse(log) {
  return {
    result: {
      response: { ResponseBase: { Error: { '@type': '/abci.StringError' }, Data: null, Log: log } },
    },
  };
}

export function installFakeRpc(handlers = {}) {
  const calls = [];
  const fetchImpl = vi.fn(async (url, init) => {
    const body = JSON.parse(init.body);
    if (body.method === 'status') {
      const status = handlers.status ?? { result: { sync_info: { latest_block_height: '1000' } } };
      calls.push('status');
      return { ok: true, status: 200, json: async () => status };
    }
    const { path, data } = body.params;
    const key = `${path} ${decode(data)}`.trim();
    calls.push(key);
    const handler = handlers[key] ?? handlers[path];
    if (!handler) throw new TypeError('Failed to fetch');
    const result = typeof handler === 'function' ? handler(key) : handler;
    return { ok: true, status: 200, json: async () => result };
  });
  vi.stubGlobal('fetch', fetchImpl);
  return { calls, fetchImpl };
}
