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

export const ACTIVE_NETWORK = NETWORKS[env.VITE_GNO_NETWORK] ?? NETWORKS.testnet;
export const EARSHOT_REALM_PATH = env.VITE_EARSHOT_REALM_PATH || ACTIVE_NETWORK.earshotRealm;
export const DEMO_ADDRESS = env.VITE_DEMO_ADDRESS || '';
export const TRY_BANNER = 'TRY IT · READ-ONLY';
