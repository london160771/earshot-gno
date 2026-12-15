import { ACTIVE_NETWORK, EARSHOT_REALM_PATH } from './networks.js';

const QUEST_BOARD_PATHS = Object.freeze({
  testnet: 'gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard',
  mainnet: '',
});

export const QUEST_BOARD_PATH = QUEST_BOARD_PATHS[ACTIVE_NETWORK.key];
