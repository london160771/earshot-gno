const TABLE = Object.freeze({
  NEW_CONTACT_WAIT: ['That contact is new.', 'You can pay them after a short wait.'],
  UNKNOWN_CONTACT: ['That name is not in your contacts.', 'Say contacts to hear your list.'],
  NAME_TAKEN: ['You already have a contact with that name.', 'Pick another name.'],
  BAD_NAME: ['That name is empty or too long.', 'Say a shorter name.'],
  BAD_ADDRESS: ['That address is not valid.', 'Say the address again.'],
  NO_AMOUNT: ['No GNOT was attached.', 'Say an amount.'],
  BAD_AMOUNT: ['That amount is not valid.', 'Say an amount above zero.'],
  WRONG_AMOUNT: ['That is not the amount asked.', 'Pay the amount asked.'],
  NAME_DOES_NOT_MATCH_ASKER: ['That contact did not send this request.', 'Say who asked.'],
  NOT_YOURS_OR_PAID: [
    'That request is not yours, or it is already paid or declined.',
    'Say requests to hear yours.',
  ],
  NO_REQUEST: ['There is no request with that number.', 'Say requests.'],
  ALREADY_ASKED: [
    'You already have a request waiting with that person.',
    'Wait until they pay it or decline it.',
  ],
  INBOX_FULL: ['That person has too many requests waiting.', 'Try again later.'],
  NO_GNOT_HERE: ['This action does not take GNOT. Nothing was sent.', 'Try again with no GNOT.'],
  ONLY_UGNOT: ['Only GNOT can be sent. Nothing was sent.', 'Send GNOT only.'],
  USER_CALLS_ONLY: ['Only a person can call this, not another app.', 'Call it from your wallet.'],
  rpc_unavailable: ['Earshot could not reach the Gno network.', 'Try again in a moment.'],
  wallet_not_connected: ['Adena is not connected.', 'Press K to connect Adena.'],
  wallet_changed: [
    'Adena is now on a different address than the one Earshot read back. Nothing was sent.',
    'Hear your wallet, then start again.',
  ],
  adena_missing: ['Adena was not found in this browser.', 'Install Adena in Chrome, then reload.'],
  wallet_rejected: ['You rejected it in Adena. Nothing was sent.', 'Start again if you want.'],
  wrong_network: [
    'Adena is on another network.',
    'Switch Adena to the Gno network shown on the banner.',
  ],
  unknown_name: ['That @name was not found.', 'Say the name again.'],
  app_not_allowed: ['That app is not in the Earshot app list.', 'Say apps to hear the list.'],
  command_not_understood: ["I didn't get that.", 'Say help.'],
  low_confidence: ["I'm not sure I heard the amount.", 'Say the amount again.'],
  insufficient_balance: ['You do not have enough GNOT for that.', 'Say a smaller amount.'],
  user_cancelled: ['Cancelled. Nothing was sent.', ''],
  realm_not_set: ['The Earshot realm path is not set yet.', 'Ask the app owner to set it.'],
  asker_not_contact: [
    'The person who asked is not in your contacts.',
    'Add them as a contact first.',
  ],
});

const RETRYABLE = new Set(['rpc_unavailable']);
const UNKNOWN_REFUSAL = 'The app refused this. Nothing was sent.';

export function gnoError(code, detail = '') {
  const known = TABLE[code];
  if (!known) {
    return { code, message: UNKNOWN_REFUSAL, retryable: false, nextAction: '', detail };
  }
  return { code, message: known[0], retryable: RETRYABLE.has(code), nextAction: known[1], detail };
}

export function isKnownCode(code) {
  return Object.hasOwn(TABLE, code);
}

const REALM_CODES = Object.keys(TABLE).filter((code) => code === code.toUpperCase());

export function realmCodeIn(text) {
  const found = REALM_CODES.find((code) => new RegExp(`\\b${code}\\b`).test(text));
  return found ?? null;
}

export function refusalFrom(rawText) {
  const text = String(rawText ?? '');
  const code = realmCodeIn(text);
  return code ? gnoError(code, text) : gnoError('REFUSED', text);
}

export class GnoError extends Error {
  constructor(envelope) {
    super(envelope.message);
    this.envelope = envelope;
  }
}
