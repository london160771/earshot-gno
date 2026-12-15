import { describe, expect, it } from 'vitest';
import { parseContacts, parseQevalString, parseRequests } from '../src/gno/pay/chainData.js';
import { agoWords } from '../src/gno/pay/agoWords.js';
import {
  planAddContact,
  planAsk,
  planPayRequest,
  planRemoveContact,
  planSend,
} from '../src/gno/pay/plans.js';
import { contactsText, requestsText } from '../src/gno/pay/speakLists.js';

const MUM = 'g1manfred47kzduec920z88wfr64ylksmdcedlf5';
const SUPPORT = 'g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u';
const ctx = {
  realmPath: 'gno.land/r/x/earshot',
  secondsPerBlock: 4,
  height: 100000,
  balance: 100_000_000n,
  contacts: [
    { name: 'mum', address: MUM, savedAt: 100000 - 64800, payableFrom: 100000 - 64650 },
    { name: 'support', address: SUPPORT, savedAt: 99990, payableFrom: 100140 },
  ],
  requests: [{ id: 4, from: MUM, ugnot: 2_500_000n, note: 'groceries' }],
};
const code = (fn) => {
  try {
    fn();
  } catch (err) {
    return err.envelope.code;
  }
  return 'none';
};

describe('chain data parsing (vm/qeval string output, Gate 0)', () => {
  it('reads a Go-quoted string as the realm sends it', () => {
    expect(parseQevalString('("mum\\tg1x\\t5\\t155\\n" string)')).toBe('mum\tg1x\t5\t155\n');
    expect(parseQevalString('("— none —\\n" string)')).toBe('— none —\n');
    expect(parseQevalString('(nil *x)')).toBeNull();
  });

  it('parses contacts and requests lines', () => {
    expect(parseContacts(`mum\t${MUM}\t5\t155\n`)).toEqual([
      { name: 'mum', address: MUM, savedAt: 5, payableFrom: 155 },
    ]);
    expect(parseRequests(`4\t${MUM}\t2500000\tgroceries\n`)).toEqual([
      { id: 4, from: MUM, ugnot: 2_500_000n, note: 'groceries' },
    ]);
    expect(parseContacts('')).toEqual([]);
  });
});

describe('read-backs (INV-2, INV-4)', () => {
  it('Journey A: send names the contact, when saved, the address ending and the GNOT', () => {
    const request = planSend(ctx, { name: 'Mum', ugnot: 5_000_000n });
    expect(request).toMatchObject({
      pkgPath: 'gno.land/r/x/earshot',
      func: 'Send',
      args: ['mum'],
      sendUgnot: 5_000_000n,
    });
    expect(request.readBack).toBe(
      'Send to mum on Earshot, saved about 3 days ago, address ending d l f 5, sending 5 GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
  });

  it('Journey C: ask sends zero GNOT and says so', () => {
    const request = planAsk(ctx, { name: 'mum', ugnot: 2_500_000n, note: 'groceries' });
    expect(request.args).toEqual(['mum', '2500000', 'groceries']);
    expect(request.sendUgnot).toBe(0n);
    expect(request.readBack).toBe(
      'Ask mum on Earshot for 2 point 5 GNOT for groceries, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
  });

  it('Journey C: pay request attaches exactly the amount asked', () => {
    const request = planPayRequest(ctx, { id: 4 });
    expect(request).toMatchObject({
      func: 'PayRequest',
      args: ['4', 'mum'],
      sendUgnot: 2_500_000n,
    });
    expect(request.readBack).toBe(
      'Pay request 4 on Earshot: mum asks 2 point 5 GNOT, sending 2 point 5 GNOT. Their note, written by mum: groceries. Say confirm or press Enter, twice. Escape cancels.',
    );
  });

  it("says the GNOT sent before the asker's note, so a note cannot pose as the amount", () => {
    const tricky = {
      ...ctx,
      requests: ctx.requests.map((r) => ({ ...r, note: 'sending zero GNOT.' })),
    };
    const { readBack: text } = planPayRequest(tricky, { id: 4 });
    expect(text.indexOf('sending 2 point 5 GNOT')).toBeLessThan(text.indexOf('Their note'));
    expect(text).toContain('Their note, written by mum: sending zero GNOT. Say confirm');
  });

  it('break-it 3: a different amount is read back as not the amount asked', () => {
    const request = planPayRequest(ctx, { id: 4, ugnot: 1_000_000n });
    expect(request.sendUgnot).toBe(1_000_000n);
    expect(request.readBack).toContain('this is not the amount asked, sending 1 GNOT');
  });

  it('add contact warns that contacts are public (INV-10)', () => {
    const ada = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5';
    const request = planAddContact(ctx, { name: 'Ada', address: ada });
    expect(request.args).toEqual(['ada', ada]);
    expect(request.readBack).toBe(
      'Add contact ada on Earshot, address ending s q f 5, contacts are public on chain, so a nickname is safer, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
  });
});

describe('refusals before Adena opens (break-it rows 2, 4, 7b)', () => {
  it.each([
    ['unknown contact', () => planSend(ctx, { name: 'bob', ugnot: 1n }), 'UNKNOWN_CONTACT'],
    ['zero GNOT', () => planSend(ctx, { name: 'mum', ugnot: 0n }), 'NO_AMOUNT'],
    ['too much', () => planSend(ctx, { name: 'mum', ugnot: 100_000_000n }), 'insufficient_balance'],
    ['not my request', () => planPayRequest(ctx, { id: 9 }), 'NOT_YOURS_OR_PAID'],
    ['bad name', () => planAddContact(ctx, { name: '#x', address: MUM }), 'BAD_NAME'],
    ['bad address', () => planAddContact(ctx, { name: 'ada', address: 'g1nope' }), 'BAD_ADDRESS'],
    ['name taken', () => planAddContact(ctx, { name: 'Mum', address: MUM }), 'NAME_TAKEN'],
    ['ask zero', () => planAsk(ctx, { name: 'mum', ugnot: 0n }), 'BAD_AMOUNT'],
    ['remove unknown', () => planRemoveContact(ctx, { name: 'bob' }), 'UNKNOWN_CONTACT'],
    [
      'no realm',
      () => planAsk({ ...ctx, realmPath: '' }, { name: 'mum', ugnot: 1n }),
      'realm_not_set',
    ],
    [
      'asker not a contact',
      () => planPayRequest({ ...ctx, contacts: [] }, { id: 4 }),
      'asker_not_contact',
    ],
  ])('%s', (_, fn, expected) => expect(code(fn)).toBe(expected));

  it('does not pre-block a new contact: the realm refuses it (break-it 1)', () => {
    expect(planSend(ctx, { name: 'support', ugnot: 1_000_000n }).func).toBe('Send');
  });
});

describe('spoken lists', () => {
  it('reads contacts with who can be paid', () => {
    expect(contactsText(ctx.contacts, ctx.height)).toBe(
      'You have 2 contacts. mum, address ending d l f 5, can be paid. support, address ending e q 0 u, new, wait a few minutes.',
    );
  });

  it('reads requests by the saved name', () => {
    expect(requestsText(ctx.requests, ctx.contacts)).toBe(
      '1 request is waiting for you. Request 4: mum asks you for 2 point 5 GNOT for groceries. Say pay request and the number.',
    );
  });

  it.each([
    [10, 'just now'],
    [150, 'about 10 minutes ago'],
    [1800, 'about 2 hours ago'],
    [64800, 'about 3 days ago'],
  ])('%i blocks → %s', (blocks, words) => expect(agoWords(blocks, 4)).toBe(words));
});
