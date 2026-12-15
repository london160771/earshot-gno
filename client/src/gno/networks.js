const env = import.meta.env;

export const NETWORKS = Object.freeze({
  testnet: Object.freeze({
    key: 'testnet',
    chainId: 'onyx-1',
    rpcUrl: env.VITE_GNO_TESTNET_RPC || 'https://rpc.onyx.testnets.gno.land',
    banner: 'REAL · GNO TESTNET',
    spokenName: 'Gno testnet',
    secondsPerBlock: 4,
  }),
  mainnet: Object.freeze({
    key: 'mainnet',
    chainId: 'gnoland-1',
    rpcUrl: env.VITE_GNO_MAINNET_RPC || 'https://rpc.gno.land',
    banner: 'REAL · GNO MAINNET',
    spokenName: 'Gno mainnet',
    secondsPerBlock: 3.5,
  }),
});

export const ACTIVE_NETWORK = NETWORKS[env.VITE_GNO_NETWORK] ?? NETWORKS.testnet;
export const EARSHOT_REALM_PATH = env.VITE_EARSHOT_REALM_PATH || '';
export const DEMO_ADDRESS = env.VITE_DEMO_ADDRESS || '';
export const TRY_BANNER = 'TRY IT · READ-ONLY';
