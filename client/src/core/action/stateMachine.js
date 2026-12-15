export const ACTION_STATES = Object.freeze({
  IDLE: 'IDLE',
  PARSED: 'PARSED',
  ASKING_INPUTS: 'ASKING_INPUTS',
  READ_BACK: 'READ_BACK',
  CONFIRM_1: 'CONFIRM_1',
  CONFIRM_2: 'CONFIRM_2',
  SIGNING: 'SIGNING',
  SUBMITTED: 'SUBMITTED',
  DONE: 'DONE',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
});

export const MIN_CONFIRM_GAP_MS = 400;

const S = ACTION_STATES;
const CONFIRMABLE = new Set([S.READ_BACK, S.CONFIRM_1]);
const CANCELLABLE = new Set([S.PARSED, S.ASKING_INPUTS, S.READ_BACK, S.CONFIRM_1, S.CONFIRM_2]);
const TERMINAL = new Set([S.DONE, S.FAILED, S.CANCELLED]);

export class IllegalTransitionError extends Error {
  constructor(from, type) {
    super(`Illegal action transition: ${type} from ${from}`);
    this.from = from;
    this.type = type;
  }
}

export function isActive(action) {
  return Boolean(action) && !TERMINAL.has(action.state);
}

export function isAwaitingConfirm(action) {
  return Boolean(action) && CONFIRMABLE.has(action.state);
}

export function readyToSign(action) {
  return (
    action.state === S.CONFIRM_2 &&
    action.confirmations === 2 &&
    action.readBackAt !== null &&
    action.request !== null
  );
}

function move(action, to, now, changes = {}) {
  return {
    ...action,
    ...changes,
    state: to,
    log: [...action.log, { from: action.state, to, at: now }],
  };
}

export function createAction(now) {
  return {
    state: S.PARSED,
    request: null,
    readBackAt: null,
    confirmations: 0,
    lastConfirmAt: null,
    outcome: null,
    result: null,
    error: null,
    log: [{ from: S.IDLE, to: S.PARSED, at: now }],
  };
}

function confirm(action, now) {
  if (action.lastConfirmAt !== null && now - action.lastConfirmAt < MIN_CONFIRM_GAP_MS) {
    return { ...action, outcome: 'ignored' };
  }
  const next = action.state === S.READ_BACK ? S.CONFIRM_1 : S.CONFIRM_2;
  return move(action, next, now, {
    confirmations: action.confirmations + 1,
    lastConfirmAt: now,
    outcome: next === S.CONFIRM_1 ? 'again' : 'ready',
  });
}

export function transition(action, event) {
  const { type, now } = event;
  const from = action.state;
  switch (type) {
    case 'ASK':
      if (from !== S.PARSED && from !== S.ASKING_INPUTS) break;
      return move(action, S.ASKING_INPUTS, now, { outcome: null });
    case 'READ_BACK':
      if ((from !== S.PARSED && from !== S.ASKING_INPUTS) || !event.request) break;
      return move(action, S.READ_BACK, now, {
        request: event.request,
        readBackAt: now,
        confirmations: 0,
        lastConfirmAt: null,
        outcome: null,
      });
    case 'CONFIRM':
      if (!CONFIRMABLE.has(from)) break;
      return confirm(action, now);
    case 'SIGN':
      if (!readyToSign(action)) break;
      return move(action, S.SIGNING, now, { outcome: null });
    case 'SUBMITTED':
      if (from !== S.SIGNING) break;
      return move(action, S.SUBMITTED, now);
    case 'DONE':
      if (from !== S.SUBMITTED) break;
      return move(action, S.DONE, now, { result: event.result });
    case 'FAIL':
      if (TERMINAL.has(from)) break;
      return move(action, S.FAILED, now, { error: event.error });
    case 'CANCEL':
      if (!CANCELLABLE.has(from)) break;
      return move(action, S.CANCELLED, now);
    default:
      break;
  }
  throw new IllegalTransitionError(from, type);
}
