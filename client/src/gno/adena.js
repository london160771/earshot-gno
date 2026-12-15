import { GnoError, gnoError, refusalFrom } from './errors.js';

const APP_NAME = 'Earshot';
const REJECTED_TYPES = new Set(['TRANSACTION_REJECTED', 'SIGN_REJECTED', 'CONNECTION_REJECTED']);
const ALREADY_CONNECTED = 'ALREADY_CONNECTED';
const SAME_NETWORK = 'REDUNDANT_CHANGE_REQUEST';
const WALLET_EVENTS = Object.freeze(['changedAccount', 'changedNetwork']);

function fail(code, detail) {
  throw new GnoError(gnoError(code, detail));
}

function checkResponse(response) {
  if (response?.status === 'success') return response.data;
  if (REJECTED_TYPES.has(response?.type)) fail('wallet_rejected', response.type);
  if (response?.type === 'NOT_CONNECTED' || response?.type === 'WALLET_LOCKED')
    fail('wallet_not_connected', response.type);
  throw new GnoError(refusalFrom(JSON.stringify(response ?? null)));
}

export function sendText(ugnot) {
  return ugnot > 0n ? `${ugnot}ugnot` : '';
}

export function createAdena(getProvider = () => globalThis.window?.adena) {
  function provider() {
    const adena = getProvider();
    if (!adena) fail('adena_missing');
    return adena;
  }

  async function account() {
    return checkResponse(await provider().GetAccount());
  }

  async function current() {
    const data = await account();
    return { address: data.address, chainId: data.chainId };
  }

  async function connect() {
    const established = await provider().AddEstablish(APP_NAME);
    if (established?.status !== 'success' && established?.type !== ALREADY_CONNECTED)
      checkResponse(established);
    return current();
  }

  function watch(onChange) {
    const adena = getProvider();
    if (typeof adena?.On !== 'function') return false;
    WALLET_EVENTS.forEach((name) => adena.On(name, () => onChange(name)));
    return true;
  }

  async function ensureNetwork(chainId) {
    const network = checkResponse(await provider().GetNetwork());
    if (network.chainId === chainId) return;
    const switched = await provider().SwitchNetwork(chainId);
    if (switched?.status !== 'success' && switched?.type !== SAME_NETWORK)
      fail('wrong_network', switched?.type);
  }

  async function broadcast(message) {
    const data = checkResponse(await provider().DoContract({ messages: [message], memo: '' }));
    return { hash: data?.hash ?? '', height: data?.height ?? '' };
  }

  function call({ caller, pkgPath, func, args, sendUgnot }) {
    return broadcast({
      type: '/vm.m_call',
      value: {
        caller,
        send: sendText(sendUgnot),
        pkg_path: pkgPath,
        func,
        args: args.map(String),
        max_deposit: '',
      },
    });
  }

  function addPackage({ creator, name, path, files }) {
    return broadcast({
      type: '/vm.m_addpkg',
      value: { creator, package: { name, path, files }, send: '', max_deposit: '' },
    });
  }

  return {
    available: () => Boolean(getProvider()),
    connect,
    account,
    current,
    watch,
    ensureNetwork,
    call,
    addPackage,
  };
}

export const adena = createAdena();
