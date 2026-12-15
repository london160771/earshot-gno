import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { WALLET_REMEMBER_STORAGE_KEY } from '../src/config.js';
import { MIN_CONFIRM_GAP_MS } from '../src/core/action/stateMachine.js';
import { NAV_ROUTES } from '../src/routing/routes.js';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';
import { installFakeRpc, okResponse } from './fakeRpc.js';

const REALM = 'gno.land/r/test/earshot';
const MUM = 'g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u';
const OTHER = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5';
const HEIGHT = 100000;
const settle = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));
const gap = () => settle(MIN_CONFIRM_GAP_MS + 20);
const polite = () => screen.getByTestId('live-polite').textContent;
const assertive = () => screen.getByTestId('live-assertive').textContent;
const quoted = (text) => `(${JSON.stringify(text)} string)`;
const connectedLabel = (address) => `Connected, address ending g1…${address.slice(-4)}`;

function chain() {
  installFakeRpc({
    status: { result: { sync_info: { latest_block_height: String(HEIGHT) } } },
    [`bank/balances/${ADDRESS}`]: okResponse('"20000000ugnot"'),
    [`vm/qeval ${REALM}.ContactList("${ADDRESS}")`]: okResponse(
      quoted(`mum\t${MUM}\t${HEIGHT - 64800}\t${HEIGHT - 64650}\n`),
    ),
    [`vm/qeval ${REALM}.OpenRequests("${ADDRESS}")`]: okResponse(quoted('')),
  });
}

function watchableAdena() {
  const adena = createFakeAdena();
  const listeners = {};
  adena.On = vi.fn((name, callback) => {
    listeners[name] = callback;
    return true;
  });
  const switchTo = (address) =>
    adena.GetAccount.mockImplementation(async () => ({
      status: 'success',
      data: { address, chainId: 'onyx-1', coins: '' },
    }));
  return { adena, listeners, switchTo };
}

function sidebarWallet() {
  return document.querySelector('.sidebar-wallet');
}

async function connectAt(path, adena) {
  vi.stubGlobal('adena', adena);
  const user = userEvent.setup();
  window.history.replaceState(null, '', path);
  const view = render(<App />);
  await user.keyboard('k');
  await settle();
  return { user, view };
}

async function say(user, text) {
  const field = screen.getByLabelText('Say or type a command');
  await user.click(field);
  await user.type(field, `${text}{Enter}`);
  await settle();
}

describe('one wallet connection for every page', () => {
  it('stays connected on every page after connecting once', async () => {
    const { user } = await connectAt('/', createFakeAdena());
    for (const route of NAV_ROUTES.filter((r) => r.path !== '/try')) {
      await user.click(screen.getByRole('link', { name: route.title }));
      expect(sidebarWallet().textContent).toBe(connectedLabel(ADDRESS));
    }
    await user.click(screen.getByRole('link', { name: 'Try it' }));
    expect(sidebarWallet().textContent).toBe('Try it: no wallet needed.');
    await user.click(screen.getByRole('link', { name: 'Pay' }));
    expect(sidebarWallet().textContent).toBe(connectedLabel(ADDRESS));
  });

  it('comes back after a reload without a new Adena prompt', async () => {
    const { view } = await connectAt('/', createFakeAdena());
    expect(window.localStorage.getItem(WALLET_REMEMBER_STORAGE_KEY)).toBe('true');
    const second = createFakeAdena();
    vi.stubGlobal('adena', second);
    view.unmount();
    render(<App />);
    await settle();
    expect(sidebarWallet().textContent).toBe(connectedLabel(ADDRESS));
    expect(second.AddEstablish).not.toHaveBeenCalled();
  });

  it('does not come back after a reload once disconnected', async () => {
    const { user, view } = await connectAt('/', createFakeAdena());
    await user.click(screen.getByRole('button', { name: 'Disconnect wallet' }));
    expect(window.localStorage.getItem(WALLET_REMEMBER_STORAGE_KEY)).toBe('false');
    view.unmount();
    render(<App />);
    await settle();
    expect(screen.getAllByRole('button', { name: 'Connect Adena' }).length).toBeGreaterThan(0);
  });

  it('refuses to sign when Adena moved to another address after the read-back', async () => {
    chain();
    const { adena, switchTo } = watchableAdena();
    const { user } = await connectAt('/pay', adena);
    await say(user, 'send 5 GNOT to mum');
    switchTo(OTHER);
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract).not.toHaveBeenCalled();
    expect(assertive()).toMatch(/^Adena is now on a different address/);
  });

  it('follows an account switch in Adena and cancels what was waiting', async () => {
    chain();
    const { adena, listeners, switchTo } = watchableAdena();
    const { user } = await connectAt('/pay', adena);
    await say(user, 'send 5 GNOT to mum');
    expect(polite()).toMatch(/^Send to mum on Earshot/);
    switchTo(OTHER);
    await act(async () => listeners.changedAccount('ACCOUNT_CHANGED'));
    await settle();
    expect(sidebarWallet().textContent).toBe(connectedLabel(OTHER));
    expect(polite()).toBe('Cancelled. Nothing was sent.');
    expect(assertive()).toMatch(/^Adena switched to address ending/);
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract).not.toHaveBeenCalled();
  });
});
