import { describe, expect, it } from 'vitest';
import { spokenError } from '../src/core/errorEnvelope.js';
import { gnoError, refusalFrom } from '../src/gno/errors.js';

describe('error envelopes (PRD §11 INV-9)', () => {
  it.each([
    ['NEW_CONTACT_WAIT', 'That contact is new. You can pay them after a short wait.'],
    ['UNKNOWN_CONTACT', 'That name is not in your contacts. Say contacts to hear your list.'],
    ['NAME_TAKEN', 'You already have a contact with that name. Pick another name.'],
    ['BAD_NAME', 'That name is empty or too long. Say a shorter name.'],
    ['NO_AMOUNT', 'No GNOT was attached. Say an amount.'],
    ['WRONG_AMOUNT', 'That is not the amount asked. Pay the amount asked.'],
    ['NAME_DOES_NOT_MATCH_ASKER', 'That contact did not send this request. Say who asked.'],
    [
      'NOT_YOURS_OR_PAID',
      'That request is not yours, or it is already paid or declined. Say requests to hear yours.',
    ],
    ['NO_REQUEST', 'There is no request with that number. Say requests.'],
    [
      'ALREADY_ASKED',
      'You already have a request waiting with that person. Wait until they pay it or decline it.',
    ],
    ['INBOX_FULL', 'That person has too many requests waiting. Try again later.'],
    ['NO_GNOT_HERE', 'This action does not take GNOT. Nothing was sent. Try again with no GNOT.'],
    ['ONLY_UGNOT', 'Only GNOT can be sent. Nothing was sent. Send GNOT only.'],
    ['rpc_unavailable', 'Earshot could not reach the Gno network. Try again in a moment.'],
    ['wallet_not_connected', 'Adena is not connected. Press K to connect Adena.'],
    ['app_not_allowed', 'That app is not in the Earshot app list. Say apps to hear the list.'],
    ['user_cancelled', 'Cancelled. Nothing was sent.'],
  ])('%s has one plain spoken sentence', (code, text) => {
    expect(spokenError(gnoError(code))).toBe(text);
  });

  it('every envelope has the four fields', () => {
    const envelope = gnoError('rpc_unavailable');
    expect(envelope).toMatchObject({
      code: 'rpc_unavailable',
      message: expect.any(String),
      retryable: true,
      nextAction: expect.any(String),
    });
  });

  it('finds a realm panic code inside a raw chain log', () => {
    const raw = 'VM call panic: NEW_CONTACT_WAIT\nStacktrace: ...';
    expect(refusalFrom(raw).code).toBe('NEW_CONTACT_WAIT');
  });

  it('turns an unknown panic into the safe sentence and keeps the raw text', () => {
    const envelope = refusalFrom('panic: something odd');
    expect(spokenError(envelope)).toBe('The app refused this. Nothing was sent.');
    expect(envelope.detail).toContain('something odd');
  });
});
