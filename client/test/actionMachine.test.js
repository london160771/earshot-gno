import { describe, expect, it } from 'vitest';
import {
  ACTION_STATES as S,
  IllegalTransitionError,
  MIN_CONFIRM_GAP_MS,
  createAction,
  readyToSign,
  transition,
} from '../src/core/action/stateMachine.js';

const request = { pkgPath: 'p', func: 'Send', args: ['mum'], sendUgnot: 1n, readBack: 'x' };

function readBack(now = 0) {
  return transition(createAction(now), { type: 'READ_BACK', request, now });
}

describe('action state machine (PRD §11, INV-2)', () => {
  it('needs a read-back then two separate confirms before SIGN', () => {
    let a = readBack(0);
    expect(() => transition(a, { type: 'SIGN', now: 1 })).toThrow(IllegalTransitionError);
    a = transition(a, { type: 'CONFIRM', now: 1000 });
    expect(a.state).toBe(S.CONFIRM_1);
    expect(readyToSign(a)).toBe(false);
    expect(() => transition(a, { type: 'SIGN', now: 1001 })).toThrow(IllegalTransitionError);
    a = transition(a, { type: 'CONFIRM', now: 1000 + MIN_CONFIRM_GAP_MS });
    expect(a.state).toBe(S.CONFIRM_2);
    expect(readyToSign(a)).toBe(true);
    a = transition(a, { type: 'SIGN', now: 3000 });
    expect(a.state).toBe(S.SIGNING);
  });

  it('ignores a second confirm that comes too fast (one key bounce is not two yeses)', () => {
    let a = transition(readBack(0), { type: 'CONFIRM', now: 1000 });
    a = transition(a, { type: 'CONFIRM', now: 1000 + MIN_CONFIRM_GAP_MS - 1 });
    expect(a.state).toBe(S.CONFIRM_1);
    expect(a.outcome).toBe('ignored');
  });

  it('cannot confirm without a read-back', () => {
    expect(() => transition(createAction(0), { type: 'CONFIRM', now: 1 })).toThrow(
      IllegalTransitionError,
    );
    expect(() => transition(createAction(0), { type: 'READ_BACK', now: 1 })).toThrow(
      IllegalTransitionError,
    );
  });

  it('cancels from any state before SIGNING, never after', () => {
    for (const a of [
      createAction(0),
      readBack(0),
      transition(readBack(0), { type: 'CONFIRM', now: 999 }),
    ])
      expect(transition(a, { type: 'CANCEL', now: 5000 }).state).toBe(S.CANCELLED);
    let a = transition(readBack(0), { type: 'CONFIRM', now: 1000 });
    a = transition(a, { type: 'CONFIRM', now: 2000 });
    a = transition(a, { type: 'SIGN', now: 2001 });
    expect(() => transition(a, { type: 'CANCEL', now: 2002 })).toThrow(IllegalTransitionError);
  });

  it('goes SIGNING → SUBMITTED → DONE, or FAILED', () => {
    let a = transition(readBack(0), { type: 'CONFIRM', now: 1000 });
    a = transition(a, { type: 'CONFIRM', now: 2000 });
    a = transition(a, { type: 'SIGN', now: 2001 });
    const failed = transition(a, { type: 'FAIL', error: { code: 'X' }, now: 2002 });
    expect(failed.state).toBe(S.FAILED);
    a = transition(a, { type: 'SUBMITTED', now: 2002 });
    a = transition(a, { type: 'DONE', result: { hash: 'H' }, now: 2003 });
    expect(a.state).toBe(S.DONE);
    expect(a.log.map((l) => l.to)).toEqual([
      S.PARSED,
      S.READ_BACK,
      S.CONFIRM_1,
      S.CONFIRM_2,
      S.SIGNING,
      S.SUBMITTED,
      S.DONE,
    ]);
  });

  it('allows asking inputs before the read-back', () => {
    let a = transition(createAction(0), { type: 'ASK', now: 1 });
    a = transition(a, { type: 'ASK', now: 2 });
    a = transition(a, { type: 'READ_BACK', request, now: 3 });
    expect(a.state).toBe(S.READ_BACK);
  });
});
