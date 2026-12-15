import { ACTIVE_NETWORK } from './networks.js';
import { decodeBase64, encodeBase64 } from './base64.js';
import { GnoError, gnoError, refusalFrom } from './errors.js';

const TIMEOUT_MS = 15000;

async function post(rpcUrl, body, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetchImpl(rpcUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) throw new GnoError(gnoError('rpc_unavailable', `HTTP ${response.status}`));
    return await response.json();
  } catch (err) {
    if (err instanceof GnoError) throw err;
    throw new GnoError(gnoError('rpc_unavailable', String(err?.message ?? err)));
  } finally {
    clearTimeout(timer);
  }
}

export function createRpc({ rpcUrl = ACTIVE_NETWORK.rpcUrl, fetchImpl } = {}) {
  function jsonRpc(method, params) {
    const body = { jsonrpc: '2.0', id: 1, method, params };
    return post(rpcUrl, body, (...args) => (fetchImpl ?? globalThis.fetch)(...args));
  }

  async function height() {
    const json = await jsonRpc('status', {});
    const value = Number(json?.result?.sync_info?.latest_block_height);
    if (!Number.isFinite(value)) throw new GnoError(gnoError('rpc_unavailable', 'no height'));
    return value;
  }

  async function abciQuery(path, data) {
    const json = await jsonRpc('abci_query', { path, data: encodeBase64(data) });
    const base = json?.result?.response?.ResponseBase;
    if (!base) throw new GnoError(gnoError('rpc_unavailable', JSON.stringify(json?.error ?? json)));
    if (base.Error)
      throw new GnoError(refusalFrom(`${JSON.stringify(base.Error)} ${base.Log ?? ''}`));
    return decodeBase64(base.Data);
  }

  return {
    rpcUrl,
    abciQuery,
    height,
    render: (pkgPath, path = '') => abciQuery('vm/qrender', `${pkgPath}:${path}`),
    funcs: async (pkgPath) => JSON.parse(await abciQuery('vm/qfuncs', pkgPath)),
    doc: async (pkgPath) => JSON.parse(await abciQuery('vm/qdoc', pkgPath)),
    evaluate: (pkgPath, expression) => abciQuery('vm/qeval', `${pkgPath}.${expression}`),
    balance: async (address) => parseUgnot(await abciQuery(`bank/balances/${address}`, '')),
  };
}

export function parseUgnot(coinsText) {
  const text = String(coinsText).replace(/"/g, '');
  const match = /(\d+)ugnot/.exec(text);
  return match ? BigInt(match[1]) : 0n;
}

export const rpc = createRpc();
