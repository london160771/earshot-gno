import { useCallback, useState } from 'react';
import { spokenError } from '../../core/errorEnvelope.js';
import { GnoError, gnoError } from '../errors.js';
import { resolveName } from '../names.js';
import { ACTIVE_NETWORK, EARSHOT_REALM_PATH } from '../networks.js';
import { rpc } from '../rpc.js';
import { parseContacts, parseQevalString, parseRequests } from '../pay/chainData.js';
import {
  planAddContact,
  planAsk,
  planPayRequest,
  planRemoveContact,
  planSend,
} from '../pay/plans.js';
import { contactsText, requestsText } from '../pay/speakLists.js';
import { parseGnot } from '../speak/gnot.js';

const PLANS = Object.freeze({
  'pay.send': planSend,
  'pay.ask': planAsk,
  'requests.pay': planPayRequest,
  'contacts.add': planAddContact,
  'contacts.remove': planRemoveContact,
});

function amountSlots(slots) {
  if (slots.amount === undefined) return slots;
  const ugnot = parseGnot(slots.amount);
  if (ugnot === null) throw new GnoError(gnoError('BAD_AMOUNT'));
  return { ...slots, ugnot };
}

async function readList(fn, address, parse) {
  const output = await rpc.evaluate(EARSHOT_REALM_PATH, `${fn}("${address}")`);
  return parse(parseQevalString(output) ?? '');
}

export async function loadPayData(address) {
  if (!EARSHOT_REALM_PATH) throw new GnoError(gnoError('realm_not_set'));
  const [contacts, requests, height, balance] = await Promise.all([
    readList('ContactList', address, parseContacts),
    readList('OpenRequests', address, parseRequests),
    rpc.height(),
    rpc.balance(address),
  ]);
  return { contacts, requests, height, balance };
}

export function usePay({ announce, account, start }) {
  const [data, setData] = useState(null);

  const sayError = useCallback(
    (err) => announce(spokenError(err?.envelope ?? gnoError('REFUSED')), { assertive: true }),
    [announce],
  );

  const refresh = useCallback(async () => {
    if (!account) throw new GnoError(gnoError('wallet_not_connected'));
    const next = await loadPayData(account.address);
    setData(next);
    return next;
  }, [account]);

  const run = useCallback(
    async (intent, slots) => {
      try {
        const fresh = await refresh();
        if (intent === 'contacts.read') return announce(contactsText(fresh.contacts, fresh.height));
        if (intent === 'requests.read')
          return announce(requestsText(fresh.requests, fresh.contacts));
        const ctx = {
          ...fresh,
          realmPath: EARSHOT_REALM_PATH,
          secondsPerBlock: ACTIVE_NETWORK.secondsPerBlock,
        };
        const resolved = slots.atName
          ? { ...slots, address: await resolveName(slots.atName) }
          : slots;
        start(PLANS[intent](ctx, amountSlots(resolved)));
      } catch (err) {
        sayError(err);
      }
    },
    [refresh, announce, start, sayError],
  );

  return { data: account ? data : null, refresh, run };
}
