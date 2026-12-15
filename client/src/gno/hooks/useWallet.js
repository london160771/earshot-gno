import { useCallback, useState } from 'react';
import { spokenError } from '../../core/errorEnvelope.js';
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

async function readEarshotPage(address) {
  if (!EARSHOT_REALM_PATH) return { sentences: [], missing: true };
  const page = cleanPage(await rpc.render(EARSHOT_REALM_PATH, address));
  return { sentences: page.sentences.filter((s) => s !== 'Earshot.' && s !== 'Latest.') };
}

export function useWallet({ announce }) {
  const [account, setAccount] = useState(null);
  const [reading, setReading] = useState(false);
  const [wallet, setWallet] = useState(null);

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
      setAccount(next);
      announce(`Connected to ${ACTIVE_NETWORK.spokenName}, ${spokenAddress(next.address)}.`);
      return next;
    } catch (err) {
      sayError(err);
      return null;
    }
  }, [announce, sayError]);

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
    setAccount(null);
    setWallet(null);
    announce(DISCONNECTED);
  }, [announce]);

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
