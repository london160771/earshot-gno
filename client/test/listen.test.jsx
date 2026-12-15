import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';
import { installFakeRpc, okResponse } from './fakeRpc.js';

const REALM = 'gno.land/r/test/earshot';
const PAGE =
  '# Earshot\n\nYou have 1 contact.\n\n1 request is waiting for you.\n\nRequest 4: mum asks for 2 point 5 GNOT for groceries.\n\n## Latest\n\nYou saved mum as a new contact.\n';
const settle = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));
const spoken = () => screen.getByTestId('live-polite').textContent;

function chainFor(address) {
  return installFakeRpc({
    [`bank/balances/${address}`]: okResponse('"5000000ugnot"'),
    [`vm/qrender ${REALM}:${address}`]: okResponse(PAGE),
  });
}

function renderAt(path) {
  window.history.replaceState(null, '', path);
  return render(<App />);
}

describe('Listen with Adena (Phase 2)', () => {
  it('K connects Adena, W reads balance and the Earshot page in screen reader mode', async () => {
    vi.stubGlobal('adena', createFakeAdena());
    const speak = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn() });
    chainFor(ADDRESS);
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('k');
    await settle();
    expect(spoken()).toBe('Connected to Gno testnet, address ending d l f 5.');
    await user.keyboard('w');
    await settle();
    expect(spoken()).toBe(
      'You have 5 GNOT. You have 1 contact. 1 request is waiting for you. Request 4: mum asks for 2 point 5 GNOT for groceries. You saved mum as a new contact.',
    );
    expect(screen.getByTestId('wallet-readout').textContent).toContain('5 GNOT');
    expect(speak).not.toHaveBeenCalled();
  });

  it('speaks with the built-in voice in voice mode', async () => {
    window.localStorage.setItem('earshot.speechMode', 'voice');
    const spokenTexts = [];
    vi.stubGlobal('speechSynthesis', {
      speak: (u) => {
        spokenTexts.push(u.text);
        setTimeout(() => u.onend?.(), 0);
      },
      cancel: vi.fn(),
    });
    vi.stubGlobal('SpeechSynthesisUtterance', function Utterance(text) {
      this.text = text;
    });
    vi.stubGlobal('adena', createFakeAdena());
    chainFor(ADDRESS);
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getAllByRole('button', { name: 'Connect Adena' })[0]);
    await settle();
    await user.click(screen.getByRole('button', { name: 'Hear wallet' }));
    await settle();
    expect(spokenTexts.at(-1)).toContain('You have 5 GNOT.');
  });

  it('sidebar connects, shows the address ending, and disconnects', async () => {
    vi.stubGlobal('adena', createFakeAdena());
    const user = userEvent.setup();
    renderAt('/');
    const sidebar = () => within(document.getElementById('sidebar'));
    await user.click(sidebar().getByRole('button', { name: 'Connect Adena' }));
    await settle();
    expect(sidebar().getByText('dlf5')).toBeTruthy();
    await user.click(sidebar().getByRole('button', { name: 'Disconnect wallet' }));
    await settle();
    expect(spoken()).toBe(
      'Disconnected. Earshot forgot your address. Press K to connect again. To remove Earshot from Adena too, use Adena connected sites.',
    );
    expect(sidebar().getByRole('button', { name: 'Connect Adena' })).toBeTruthy();
    await user.keyboard('w');
    await settle();
    expect(spoken()).toBe('Adena is not connected. Press K to connect Adena.');
  });

  it('"disconnect" by voice or typing works too', async () => {
    vi.stubGlobal('adena', createFakeAdena());
    const user = userEvent.setup();
    renderAt('/');
    const field = screen.getByLabelText('Say or type a command');
    await user.type(field, 'disconnect{Enter}');
    await settle();
    expect(spoken()).toBe('Adena is not connected. Press K to connect Adena.');
    await user.keyboard('{Escape}');
    await user.click(document.body);
    await user.keyboard('k');
    await settle();
    await user.type(field, 'disconnect wallet{Enter}');
    await settle();
    expect(spoken()).toMatch(/^Disconnected\./);
  });

  it('switches Adena to the app network', async () => {
    const fake = createFakeAdena({ chainId: 'gnoland-1' });
    fake.SwitchNetwork = vi.fn(async (id) => {
      fake.GetAccount.mockResolvedValue({
        status: 'success',
        data: { address: ADDRESS, chainId: id },
      });
      return { status: 'success' };
    });
    vi.stubGlobal('adena', fake);
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('k');
    await settle();
    expect(fake.SwitchNetwork).toHaveBeenCalledWith('onyx-1');
    expect(spoken()).toContain('Connected to Gno testnet');
  });

  it('says plainly when Adena is missing', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('k');
    await settle();
    expect(screen.getByTestId('live-assertive').textContent).toBe(
      'Adena was not found in this browser. Install Adena in Chrome, then reload.',
    );
  });

  it('W before connecting asks to connect', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('w');
    await settle();
    expect(spoken()).toBe('Adena is not connected. Press K to connect Adena.');
  });

  it('speaks rpc_unavailable when the chain cannot be reached', async () => {
    vi.stubGlobal('adena', createFakeAdena());
    installFakeRpc({});
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('k');
    await settle();
    await user.keyboard('w');
    await settle();
    expect(screen.getByTestId('live-assertive').textContent).toBe(
      'Earshot could not reach the Gno network. Try again in a moment.',
    );
  });
});

describe('Try it (FR-TRY-001)', () => {
  it('reads the demo address with no wallet and shows the read-only banner', async () => {
    chainFor(ADDRESS);
    const user = userEvent.setup();
    renderAt('/try');
    expect(screen.getByText('TRY IT · READ-ONLY')).toBeTruthy();
    await user.keyboard('w');
    await settle();
    expect(spoken()).toContain('You have 5 GNOT.');
  });

  it('reads a pasted address and refuses a bad one', async () => {
    const other = 'g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u';
    chainFor(other);
    const user = userEvent.setup();
    renderAt('/try');
    const field = screen.getByLabelText('Gno address to hear');
    await user.clear(field);
    await user.type(field, 'g1nope');
    await user.click(screen.getByRole('button', { name: 'Hear this address' }));
    await settle();
    expect(field.getAttribute('aria-invalid')).toBe('true');
    await user.clear(field);
    await user.type(field, other);
    await user.click(screen.getByRole('button', { name: 'Hear this address' }));
    await settle();
    expect(spoken()).toContain('You have 5 GNOT.');
  });

  it('will not connect a wallet on Try it', async () => {
    vi.stubGlobal('adena', createFakeAdena());
    const user = userEvent.setup();
    renderAt('/try');
    await user.keyboard('k');
    await settle();
    expect(spoken()).toBe('Try it is read-only. Open Listen to connect Adena.');
  });
});
