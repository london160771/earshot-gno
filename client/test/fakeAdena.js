import { vi } from 'vitest';

export const ADDRESS = 'g1manfred47kzduec920z88wfr64ylksmdcedlf5';

export function createFakeAdena({ chainId = 'onyx-1', contract } = {}) {
  return {
    AddEstablish: vi.fn(async () => ({ status: 'success', type: 'CONNECTION_SUCCESS' })),
    GetAccount: vi.fn(async () => ({
      status: 'success',
      data: { address: ADDRESS, chainId, coins: '1000000ugnot' },
    })),
    GetNetwork: vi.fn(async () => ({ status: 'success', data: { chainId } })),
    SwitchNetwork: vi.fn(async (id) => ({ status: 'success', data: { chainId: id } })),
    DoContract: vi.fn(
      contract ??
        (async () => ({
          status: 'success',
          type: 'TRANSACTION_SUCCESS',
          data: { hash: 'ABC123XYZ789', height: '9' },
        })),
    ),
  };
}
