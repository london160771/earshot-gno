import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { MIN_CONFIRM_GAP_MS } from '../src/core/action/stateMachine.js';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';
import { installFakeRpc, okResponse } from './fakeRpc.js';

const REALM = 'gno.land/r/test/earshot';
const SUPPORT = 'g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u';
const HEIGHT = 100000;
const settle = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));
const polite = () => screen.getByTestId('live-polite').textContent;
const assertive = () => screen.getByTestId('live-assertive').textContent;
const quoted = (text) => `(${JSON.stringify(text)} string)`;

function chain({ contacts, requests = '' } = {}) {
  const list =
    contacts ??
    `mum\t${SUPPORT}\t${HEIGHT - 64800}\t${HEIGHT - 64650}\nnewbie\t${ADDRESS}\t${HEIGHT - 2}\t${HEIGHT + 148}\n`;
  return installFakeRpc({
    status: { result: { sync_info: { latest_block_height: String(HEIGHT) } } },
    [`bank/balances/${ADDRESS}`]: okResponse('"20000000ugnot"'),
    [`vm/qeval ${REALM}.ContactList("${ADDRESS}")`]: okResponse(quoted(list)),
    [`vm/qeval ${REALM}.OpenRequests("${ADDRESS}")`]: okResponse(quoted(requests)),
    [`vm/qrender ${REALM}:${ADDRESS}`]: okResponse('# Earshot\n'),
  });
}

async function connectedPay(adena = createFakeAdena()) {
  vi.stubGlobal('adena', adena);
  const user = userEvent.setup();
  window.history.replaceState(null, '', '/pay');
  render(<App />);
  await user.keyboard('k');
  await settle();
  return { user, adena };
}

async function say(user, text) {
  const field = screen.getByLabelText('Say or type a command');
  await user.click(field);
  await user.type(field, `${text}{Enter}`);
  await settle();
}

const gap = () => settle(MIN_CONFIRM_GAP_MS + 20);

describe('Pay journeys (PRD §22, INV-2)', () => {
  it('Journey A: send reads back, needs two confirms, then signs once', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'send 5 GNOT to mum');
    expect(polite()).toBe(
      'Send to mum on Earshot, saved about 3 days ago, address ending e q 0 u, sending 5 GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
    await gap();
    await say(user, 'confirm');
    expect(polite()).toBe('Confirmed once. Say confirm or press Enter again to sign.');
    expect(adena.DoContract).not.toHaveBeenCalled();
    await gap();
    await say(user, 'yes');
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
    expect(adena.DoContract.mock.calls[0][0].messages[0]).toEqual({
      type: '/vm.m_call',
      value: {
        caller: ADDRESS,
        send: '5000000ugnot',
        pkg_path: REALM,
        func: 'Send',
        args: ['mum'],
        max_deposit: '',
      },
    });
    expect(polite()).toBe('Done. Transaction ending X Y Z 7 8 9.');
    expect(screen.getByText('ABC123XYZ789')).toBeTruthy();
  });

  it('after a form like Add contact, Enter confirms without clicking', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await user.type(screen.getByLabelText('Name'), 'ada');
    await user.type(
      screen.getByLabelText('Gno address (g1…)'),
      'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5{Enter}',
    );
    await settle();
    expect(polite()).toMatch(/^Add contact ada on Earshot/);
    expect(document.activeElement.id).toBe('command-input');
    await gap();
    await user.keyboard('{Enter}');
    await settle();
    expect(polite()).toBe('Confirmed once. Say confirm or press Enter again to sign.');
    await gap();
    await user.keyboard('{Enter}');
    await settle();
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
    expect(adena.DoContract.mock.calls[0][0].messages[0].value.func).toBe('AddContact');
  });

  it('Enter on an empty command line confirms, like saying confirm', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'send 1 GNOT to mum');
    await gap();
    await say(user, '');
    await gap();
    await say(user, '');
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
  });

  it('break-it 5: Escape after the read-back cancels and sends nothing', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'send 5 GNOT to mum');
    await gap();
    await say(user, 'confirm');
    await user.keyboard('{Escape}');
    await settle();
    expect(polite()).toBe('Cancelled. Nothing was sent.');
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract).not.toHaveBeenCalled();
  });

  it('break-it 2: an unknown name is refused before Adena opens', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'send 5 GNOT to bob');
    expect(assertive()).toBe('That name is not in your contacts. Say contacts to hear your list.');
    expect(screen.queryByRole('heading', { name: 'Hear it back' })).toBeNull();
    expect(adena.DoContract).not.toHaveBeenCalled();
  });

  it('break-it 1: the realm refuses a new contact and Earshot says why', async () => {
    chain();
    const adena = createFakeAdena({
      contract: async () => ({
        status: 'failure',
        type: 'TRANSACTION_FAILED',
        message: 'panic: NEW_CONTACT_WAIT',
      }),
    });
    const { user } = await connectedPay(adena);
    await say(user, 'send 1 GNOT to newbie');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(assertive()).toBe(
      'Newbie is a new contact. You can pay them after a short wait. Nothing was sent.',
    );
    expect(screen.getByTestId('action-state').textContent).toBe('Refused. Nothing was sent.');
  });

  it('a new command while Adena is open does not start a second action', async () => {
    chain();
    const adena = createFakeAdena({ contract: () => new Promise(() => {}) });
    const { user } = await connectedPay(adena);
    await say(user, 'send 1 GNOT to mum');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    await say(user, 'send 2 GNOT to mum');
    expect(polite()).toBe('Adena is still open. Approve or reject it there first.');
    await user.keyboard('{Escape}');
    await settle();
    expect(screen.getByTestId('action-state').textContent).toBe('Waiting for Adena.');
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
  });

  it('rejecting in Adena is spoken plainly', async () => {
    chain();
    const adena = createFakeAdena({
      contract: async () => ({ status: 'failure', type: 'TRANSACTION_REJECTED' }),
    });
    const { user } = await connectedPay(adena);
    await say(user, 'send 1 GNOT to mum');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(assertive()).toBe(
      'You rejected it in Adena. Nothing was sent. Start again if you want.',
    );
  });

  it('Journey C: hear requests, then pay one with the exact amount', async () => {
    chain({ requests: `4\t${SUPPORT}\t2500000\tgroceries\n` });
    const { user, adena } = await connectedPay();
    await user.keyboard('q');
    await settle();
    expect(polite()).toBe(
      '1 request is waiting for you. Request 4: mum asks you for 2 point 5 GNOT for groceries. Say pay request and the number.',
    );
    await say(user, 'pay request 4');
    expect(polite()).toContain('sending 2 point 5 GNOT.');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    const value = adena.DoContract.mock.calls[0][0].messages[0].value;
    expect(value).toMatchObject({ func: 'PayRequest', args: ['4', 'mum'], send: '2500000ugnot' });
  });

  it('break-it 3: a different amount is read back, then the realm says WRONG_AMOUNT', async () => {
    chain({ requests: `4\t${SUPPORT}\t2500000\tgroceries\n` });
    const adena = createFakeAdena({
      contract: async () => ({
        status: 'failure',
        type: 'TRANSACTION_FAILED',
        message: 'WRONG_AMOUNT',
      }),
    });
    const { user } = await connectedPay(adena);
    await say(user, 'pay request 4 with 1 GNOT');
    expect(polite()).toContain('this is not the amount asked, sending 1 GNOT.');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(assertive()).toBe(
      'That is not the amount asked. Pay the amount asked. Nothing was sent.',
    );
  });

  it('break-it 4: a request already paid is refused before Adena opens', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'pay request 4');
    expect(assertive()).toBe(
      'That request is not yours, or it is already paid or declined. Say requests to hear yours.',
    );
    expect(adena.DoContract).not.toHaveBeenCalled();
  });

  it('ask sends zero GNOT and says so (INV-4)', async () => {
    chain();
    const { user, adena } = await connectedPay();
    await say(user, 'ask mum for 2 GNOT for lunch');
    expect(polite()).toContain('sending zero GNOT.');
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract.mock.calls[0][0].messages[0].value).toMatchObject({
      func: 'Ask',
      args: ['mum', '2000000', 'lunch'],
      send: '',
    });
  });

  it('Journey D: add contact by @name reads back the name and address ending', async () => {
    const rpc = chain();
    const users = {
      'vm/qeval gno.land/r/sys/users.ResolveName("ada")': okResponse(
        '(&(struct{("g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5" .uverse.address),("ada" string),(false bool)} gno.land/r/sys/users.UserData) *gno.land/r/sys/users.UserData)\n(true bool)',
      ),
      'vm/qeval gno.land/r/sys/users.ResolveName("nobody")': okResponse(
        '(nil *gno.land/r/sys/users.UserData)\n(false bool)',
      ),
    };
    const base = rpc.fetchImpl.getMockImplementation();
    rpc.fetchImpl.mockImplementation(async (url, init) => {
      const { params } = JSON.parse(init.body);
      const key = params?.data
        ? `${params.path} ${Buffer.from(params.data, 'base64').toString()}`
        : '';
      if (users[key]) return { ok: true, status: 200, json: async () => users[key] };
      return base(url, init);
    });
    const { user, adena } = await connectedPay();
    await say(user, 'add contact Ada at ada');
    expect(polite()).toBe(
      'Add contact ada on Earshot, @ada, address ending s q f 5, contacts are public on chain, so a nickname is safer, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract.mock.calls[0][0].messages[0].value).toMatchObject({
      func: 'AddContact',
      args: ['ada', 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5'],
      send: '',
    });
    await say(user, 'add contact bob at @nobody');
    expect(assertive()).toBe('That @name was not found. Say the name again.');
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
  });

  it('hears contacts', async () => {
    chain();
    const { user } = await connectedPay();
    await say(user, 'contacts');
    expect(polite()).toBe(
      'You have 2 contacts. mum, address ending e q 0 u, can be paid. newbie, address ending d l f 5, new, wait a few minutes.',
    );
  });

  it('Try it refuses to pay', async () => {
    chain();
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/try');
    render(<App />);
    await say(user, 'send 5 GNOT to mum');
    expect(polite()).toBe('Try it is read-only. Nothing can be signed or sent here.');
  });

  it('a payment before connecting asks to connect', async () => {
    chain();
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/pay');
    render(<App />);
    await say(user, 'send 5 GNOT to mum');
    expect(polite()).toBe('Adena is not connected. Press K to connect Adena.');
  });
});

describe('Pay screen accessibility', () => {
  it('has no serious axe issues while a read-back waits for confirm', async () => {
    const axe = (await import('axe-core')).default;
    chain();
    const { user } = await connectedPay();
    await say(user, 'send 5 GNOT to mum');
    expect(screen.getByRole('heading', { name: 'Hear it back' })).toBeTruthy();
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(result.violations.filter((v) => ['serious', 'critical'].includes(v.impact))).toEqual([]);
  });
});
