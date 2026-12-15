import { useCallback, useEffect, useRef, useState } from 'react';
import { WALLET_REMEMBER_STORAGE_KEY } from '../../config.js';
import { spokenError } from '../../core/errorEnvelope.js';
import { readLocal, writeLocal } from '../../storage/localStore.js';
import { adena } from '../adena.js';
import { gnoError } from '../errors.js';
import { ACTIVE_NETWORK, EARSHOT_REALM_PATH } from '../networks.js';
import { rpc } from '../rpc.js';
import { spokenAddress } from '../speak/address.js';
import { cleanPage } from '../speak/cleanPage.js';
import { displayGnot, spokenGnot } from '../speak/gnot.js';

const NO_TARGET = 'Connect Adena first. Press K.';
const DISCONNECTED =
  'Disconnected. Earshot forgot your address. Press K to connect again. To remove Earshot from Adena too, use Adena connected sites.';

function remember(connected) {
  writeLocal(WALLET_REMEMBER_STORAGE_KEY, connected);
}

function changeText(previous, next) {
  if (next.address !== previous.address)
    return `Adena switched to ${spokenAddress(next.address)}. Earshot now uses this address.`;
  if (next.chainId !== ACTIVE_NETWORK.chainId) return spokenError(gnoError('wrong_network'));
  return `Adena is back on ${ACTIVE_NETWORK.spokenName}.`;
}

async function readEarshotPage(address) {
  if (!EARSHOT_REALM_PATH) return { sentences: [], missing: true };
  const page = cleanPage(await rpc.render(EARSHOT_REALM_PATH, address));
  return { sentences: page.sentences.filter((s) => s !== 'Earshot.' && s !== 'Latest.') };
}

export function useWallet({ announce }) {
  const [account, setAccount] = useState(null);
  const [reading, setReading] = useState(false);
  const [wallet, setWallet] = useState(null);
  const accountRef = useRef(null);
  const watchingRef = useRef(false);

  const applyAccount = useCallback((next) => {
    accountRef.current = next;
    setAccount(next);
    setWallet(null);
    remember(Boolean(next));
  }, []);

  const sayError = useCallback(
    (err) => announce(spokenError(err?.envelope ?? gnoError('REFUSED')), { assertive: true }),
    [announce],
  );

  const connect = useCallback(async () => {
    try {
      let next = await adena.connect();
      if (next.chainId !== ACTIVE_NETWORK.chainId) {
        await adena.ensureNetwork(ACTIVE_NETWORK.chainId);
        next = await adena.connect();
      }
      applyAccount(next);
      announce(`Connected to ${ACTIVE_NETWORK.spokenName}, ${spokenAddress(next.address)}.`);
      return next;
    } catch (err) {
      sayError(err);
      return null;
    }
  }, [announce, sayError, applyAccount]);

  const onWalletChange = useCallback(async () => {
    const previous = accountRef.current;
    if (!previous) return;
    try {
      const next = await adena.current();
      if (next.address === previous.address && next.chainId === previous.chainId) return;
      applyAccount(next);
      announce(changeText(previous, next), { assertive: true });
    } catch (err) {
      applyAccount(null);
      sayError(err);
    }
  }, [announce, sayError, applyAccount]);

  const changeRef = useRef(onWalletChange);

  useEffect(() => {
    changeRef.current = onWalletChange;
  }, [onWalletChange]);

  useEffect(() => {
    if (!account || watchingRef.current) return;
    watchingRef.current = adena.watch(() => changeRef.current());
  }, [account]);

  useEffect(() => {
    if (!readLocal(WALLET_REMEMBER_STORAGE_KEY, false)) return undefined;
    let active = true;
    const restore = async () => {
      if (!active || accountRef.current || !adena.available()) return;
      try {
        const next = await adena.current();
        if (active && !accountRef.current && next.chainId === ACTIVE_NETWORK.chainId)
          applyAccount(next);
      } catch {
        remember(false);
      }
    };
    restore();
    window.addEventListener('load', restore, { once: true });
    return () => {
      active = false;
      window.removeEventListener('load', restore);
    };
  }, [applyAccount]);

  const hear = useCallback(
    async (address) => {
      if (!address) return announce(NO_TARGET);
      setReading(true);
      try {
        const [balance, page] = await Promise.all([rpc.balance(address), readEarshotPage(address)]);
        setWallet({ address, balance, sentences: page.sentences, missing: page.missing });
        const lines = [`You have ${spokenGnot(balance)}.`, ...page.sentences];
        if (page.missing) lines.push(spokenError(gnoError('realm_not_set')));
        announce(lines.join(' '));
      } catch (err) {
        sayError(err);
      } finally {
        setReading(false);
      }
    },
    [announce, sayError],
  );

  const clear = useCallback(() => setWallet(null), []);

  const disconnect = useCallback(() => {
    applyAccount(null);
    announce(DISCONNECTED);
  }, [announce, applyAccount]);

  return {
    account,
    connected: Boolean(account),
    reading,
    wallet,
    balanceText: wallet ? displayGnot(wallet.balance) : '',
    connect,
    disconnect,
    hear,
    clear,
  };
}
