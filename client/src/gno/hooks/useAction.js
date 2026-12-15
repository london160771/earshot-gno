import { useCallback, useRef, useState } from 'react';
import {
  createAction,
  isActive,
  isAwaitingConfirm,
  transition,
} from '../../core/action/stateMachine.js';
import { spokenError } from '../../core/errorEnvelope.js';
import { adena } from '../adena.js';
import { GnoError, gnoError } from '../errors.js';
import { ACTIVE_NETWORK } from '../networks.js';

const HASH_ENDING = 6;
const NOTHING_SENT = 'Nothing was sent.';
const CONFIRMED_ONCE = 'Confirmed once. Say confirm or press Enter again to sign.';
const ADENA_OPEN = 'Adena is open. Check it and approve. Do not edit anything in Adena.';
const TOO_FAST = 'Wait a moment, then confirm again.';
const STILL_SIGNING = 'Adena is still open. Approve or reject it there first.';
const BUSY_STATES = new Set(['SIGNING', 'SUBMITTED']);

function spelledEnding(hash) {
  return hash.slice(-HASH_ENDING).split('').join(' ');
}

function failureText(envelope, request) {
  if (envelope.code === 'NEW_CONTACT_WAIT' && request?.contactName) {
    const name = request.contactName.charAt(0).toUpperCase() + request.contactName.slice(1);
    return `${name} is a new contact. You can pay them after a short wait. ${NOTHING_SENT}`;
  }
  const text = spokenError(envelope);
  return text.includes(NOTHING_SENT) ? text : `${text} ${NOTHING_SENT}`;
}

export function useAction({ announce, account, signer = adena, onDone }) {
  const [action, setAction] = useState(null);
  const ref = useRef(null);

  const apply = useCallback((event) => {
    const next = transition(ref.current, { ...event, now: Date.now() });
    ref.current = next;
    setAction(next);
    return next;
  }, []);

  const start = useCallback(
    (request) => {
      if (BUSY_STATES.has(ref.current?.state)) return announce(STILL_SIGNING);
      ref.current = createAction(Date.now());
      apply({ type: 'READ_BACK', request });
      announce(request.readBack);
    },
    [apply, announce],
  );

  const sign = useCallback(async () => {
    const { request } = apply({ type: 'SIGN' });
    announce(ADENA_OPEN);
    try {
      if (!account) throw new GnoError(gnoError('wallet_not_connected'));
      await signer.ensureNetwork(ACTIVE_NETWORK.chainId);
      const signing = await signer.account();
      if (signing.address !== account.address) throw new GnoError(gnoError('wallet_changed'));
      const tx = await signer.call({ caller: account.address, ...request });
      apply({ type: 'SUBMITTED' });
      apply({ type: 'DONE', result: tx });
      announce(`Done. Transaction ending ${spelledEnding(tx.hash)}.`);
      onDone?.(request, tx);
    } catch (err) {
      const envelope = err?.envelope ?? gnoError('REFUSED', String(err));
      apply({ type: 'FAIL', error: envelope });
      announce(failureText(envelope, request), { assertive: true });
    }
  }, [apply, announce, account, signer, onDone]);

  const confirm = useCallback(() => {
    if (!isAwaitingConfirm(ref.current)) return false;
    const next = apply({ type: 'CONFIRM' });
    if (next.outcome === 'ignored') announce(TOO_FAST);
    else if (next.outcome === 'again') announce(CONFIRMED_ONCE);
    else sign();
    return true;
  }, [apply, announce, sign]);

  const cancel = useCallback(() => {
    const current = ref.current;
    if (!isActive(current) || BUSY_STATES.has(current.state)) return false;
    apply({ type: 'CANCEL' });
    announce(`Cancelled. ${NOTHING_SENT}`);
    return true;
  }, [apply, announce]);

  return {
    action,
    awaitingConfirm: isAwaitingConfirm(action),
    start,
    confirm,
    cancel,
  };
}
