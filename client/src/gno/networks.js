import { readLocal, writeLocal } from '../storage/localStore.js';

const env = import.meta.env;

export const NETWORKS = Object.freeze({
  testnet: Object.freeze({
    key: 'testnet',
    chainId: 'onyx-1',
    rpcUrl: env.VITE_GNO_TESTNET_RPC || 'https://rpc.onyx.testnets.gno.land',
    banner: 'REAL · GNO TESTNET',
    spokenName: 'Gno testnet',
    secondsPerBlock: 4,
    earshotRealm: 'gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot',
  }),
  mainnet: Object.freeze({
    key: 'mainnet',
    chainId: 'gnoland-1',
    rpcUrl: env.VITE_GNO_MAINNET_RPC || 'https://rpc.gno.land',
    banner: 'REAL · GNO MAINNET',
    spokenName: 'Gno mainnet',
    secondsPerBlock: 3.5,
    earshotRealm: '',
  }),
});

export const NETWORK_STORAGE_KEY = 'earshot.network';

export const DEFAULT_NETWORK = NETWORKS[env.VITE_GNO_NETWORK] ?? NETWORKS.testnet;

export function realmPathOn(network) {
  const override = network.key === DEFAULT_NETWORK.key ? env.VITE_EARSHOT_REALM_PATH : '';
  return override || network.earshotRealm;
}

export const CHOOSABLE_NETWORKS = Object.freeze(
  Object.values(NETWORKS).filter((network) => realmPathOn(network)),
);

export function pickNetwork(storedKey) {
  return CHOOSABLE_NETWORKS.find((network) => network.key === storedKey) ?? DEFAULT_NETWORK;
}

export const ACTIVE_NETWORK = pickNetwork(readLocal(NETWORK_STORAGE_KEY, ''));
export const EARSHOT_REALM_PATH = realmPathOn(ACTIVE_NETWORK);

export function chooseNetwork(key) {
  writeLocal(NETWORK_STORAGE_KEY, pickNetwork(key).key);
  window.location.reload();
}
export const DEMO_ADDRESS = env.VITE_DEMO_ADDRESS || '';
export const TRY_BANNER = 'TRY IT · READ-ONLY';
