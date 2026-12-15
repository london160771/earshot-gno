import { USERS_REALM_PATH } from './names.js';
import { ACTIVE_NETWORK, EARSHOT_REALM_PATH } from './networks.js';

const QUEST_BOARD_PATHS = Object.freeze({
  testnet: 'gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard',
  mainnet: '',
});

const TAVERN_BETS_PATHS = Object.freeze({
  testnet: 'gno.land/r/g1f32nmr66mmu8yu3kty2z9y9pvsmwtymx7yz595/tavernbets',
  mainnet: '',
});

export const QUEST_BOARD_PATH = QUEST_BOARD_PATHS[ACTIVE_NETWORK.key];
export const TAVERN_BETS_PATH = TAVERN_BETS_PATHS[ACTIVE_NETWORK.key];

const ALL_APPS = [
  {
    key: 'earshot',
    name: 'Earshot',
    path: EARSHOT_REALM_PATH,
    words: ['earshot', 'my earshot page'],
  },
  {
    key: 'questboard',
    name: 'Tavern quest board',
    path: QUEST_BOARD_PATH,
    words: ['quest board', 'tavern quest board', 'the quest board', 'quests', 'tavern board'],
  },
  {
    key: 'tavernbets',
    name: 'Tavern Bets',
    path: TAVERN_BETS_PATH,
    words: ['tavern bets', 'bets', 'betting', 'the bets'],
  },
  {
    key: 'users',
    name: 'Gno names',
    path: USERS_REALM_PATH,
    words: ['gno names', 'names', 'users', 'r sys users', 'sys users', 'user names'],
    readOnly: true,
  },
];

export const APPS = Object.freeze(ALL_APPS.filter((app) => app.path));

export function findApp({ name, index }) {
  if (index !== undefined) return APPS[index - 1] ?? null;
  const text = String(name ?? '').trim();
  return APPS.find((app) => app.words.includes(text) || app.name.toLowerCase() === text) ?? null;
}

export function appsText() {
  const lines = APPS.map((app, i) => `${i + 1}, ${app.name}.`);
  return `${APPS.length} apps. ${lines.join(' ')} Say open and the app name.`;
}
