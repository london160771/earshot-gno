import { describe, expect, it, vi } from 'vitest';
import { createRpc, parseUgnot } from '../src/gno/rpc.js';
import { errorResponse, installFakeRpc, okResponse } from './fakeRpc.js';

const BOARD = 'gno.land/r/demo/board';

describe('Gno RPC reads (FR-NET-001)', () => {
  it('sends abci_query with a base64 pkgpath:path for vm/qrender', async () => {
    const { fetchImpl } = installFakeRpc({ [`vm/qrender ${BOARD}:`]: okResponse('# Board') });
    const rpc = createRpc({ rpcUrl: 'https://rpc.example' });
    expect(await rpc.render(BOARD)).toBe('# Board');
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://rpc.example');
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ jsonrpc: '2.0', method: 'abci_query' });
    expect(body.params).toEqual({ path: 'vm/qrender', data: btoa(`${BOARD}:`) });
  });

  it('parses vm/qfuncs and vm/qdoc as JSON', async () => {
    installFakeRpc({
      [`vm/qfuncs ${BOARD}`]: okResponse('[{"FuncName":"Hi"}]'),
      [`vm/qdoc ${BOARD}`]: okResponse('{"funcs":[]}'),
    });
    const rpc = createRpc();
    expect(await rpc.funcs(BOARD)).toEqual([{ FuncName: 'Hi' }]);
    expect(await rpc.doc(BOARD)).toEqual({ funcs: [] });
  });

  it('keeps UTF-8 text intact', async () => {
    installFakeRpc({ [`vm/qrender ${BOARD}:`]: okResponse('— none —') });
    expect(await createRpc().render(BOARD)).toBe('— none —');
  });

  it('reads a bank balance as BigInt ugnot', async () => {
    installFakeRpc({ 'bank/balances/g1abc': okResponse('"50086835974ugnot"') });
    expect(await createRpc().balance('g1abc')).toBe(50086835974n);
    expect(parseUgnot('""')).toBe(0n);
  });

  it('maps a network failure to rpc_unavailable (retryable)', async () => {
    installFakeRpc({});
    await expect(createRpc().render(BOARD)).rejects.toMatchObject({
      envelope: { code: 'rpc_unavailable', retryable: true },
    });
  });

  it('maps an HTTP error to rpc_unavailable', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 502, json: async () => ({}) }));
    await expect(createRpc().render(BOARD)).rejects.toMatchObject({
      envelope: { code: 'rpc_unavailable' },
    });
  });

  it('maps a realm panic in the query to its code', async () => {
    installFakeRpc({ 'vm/qeval': errorResponse('panic: UNKNOWN_CONTACT') });
    await expect(createRpc().evaluate(BOARD, 'X()')).rejects.toMatchObject({
      envelope: { code: 'UNKNOWN_CONTACT' },
    });
  });
});
