import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { QUEST_BOARD_PATH, TAVERN_BETS_PATH } from '../src/gno/apps.js';
import { MIN_CONFIRM_GAP_MS } from '../src/core/action/stateMachine.js';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';
import { installFakeRpc, okResponse } from './fakeRpc.js';
import doc from './fixtures/questboard.qdoc.json';
import funcs from './fixtures/questboard.qfuncs.json';
import boardPage from './fixtures/questboard.render.md?raw';
import betsDoc from './fixtures/tavernbets.qdoc.json';
import betsFuncs from './fixtures/tavernbets.qfuncs.json';
import betsPage from './fixtures/tavernbets.render.md?raw';

const settle = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));
const gap = () => settle(MIN_CONFIRM_GAP_MS + 20);
const polite = () => screen.getByTestId('live-polite').textContent;
const assertive = () => screen.getByTestId('live-assertive').textContent;

function chain() {
  return installFakeRpc({
    [`vm/qrender ${QUEST_BOARD_PATH}:`]: okResponse(boardPage),
    [`vm/qdoc ${QUEST_BOARD_PATH}`]: okResponse(JSON.stringify(doc)),
    [`vm/qfuncs ${QUEST_BOARD_PATH}`]: okResponse(JSON.stringify(funcs)),
    [`vm/qrender ${TAVERN_BETS_PATH}:`]: okResponse(betsPage),
    [`vm/qdoc ${TAVERN_BETS_PATH}`]: okResponse(JSON.stringify(betsDoc)),
    [`vm/qfuncs ${TAVERN_BETS_PATH}`]: okResponse(JSON.stringify(betsFuncs)),
    'vm/qrender gno.land/r/sys/users:': okResponse('# Gno names\n\nRegistered users.\n'),
  });
}

function renderAt(path) {
  window.history.replaceState(null, '', path);
  render(<App />);
  return userEvent.setup();
}

async function say(user, text) {
  const field = screen.getByLabelText('Say or type a command');
  await user.click(field);
  await user.type(field, `${text}{Enter}`);
  await settle();
}

async function connect(user) {
  await user.keyboard('k');
  await settle();
}

describe('Voice browser on the quest board (Act 3, PRD §27 Phase 4)', () => {
  it('opens the board, reads the menu, takes quest 3 after two confirms', async () => {
    chain();
    const adena = createFakeAdena();
    vi.stubGlobal('adena', adena);
    const user = renderAt('/');
    await connect(user);
    await say(user, 'open quest board');
    expect(window.location.pathname).toBe('/apps');
    expect(polite()).toMatch(/Say read the page, or what can I do\.$/);
    await say(user, 'what can I do');
    expect(polite()).toMatch(/^Tavern quest board actions\. 1, Post quest/);
    await say(user, 'number two');
    expect(polite()).toBe('Say the quest id, as a whole number.');
    expect(screen.getByTestId('app-question').textContent).toContain('Say the quest id');
    await say(user, 'banana');
    expect(polite()).toBe('That is not a whole number. Say the quest id, as a whole number.');
    await say(user, 'three');
    expect(polite()).toBe(
      'Accept quest on Tavern quest board, quest id 3, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract).not.toHaveBeenCalled();
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract).toHaveBeenCalledTimes(1);
    expect(adena.DoContract.mock.calls[0][0].messages[0].value).toEqual({
      caller: ADDRESS,
      send: '',
      pkg_path: QUEST_BOARD_PATH,
      func: 'AcceptQuest',
      args: ['3'],
      max_deposit: '',
    });
    expect(polite()).toBe('Done. Transaction ending X Y Z 7 8 9.');
  });

  it('reads the cleaned page with no raw g1 addresses (FR-VB-001)', async () => {
    chain();
    const user = renderAt('/apps');
    await say(user, 'open quest board');
    await user.keyboard('p');
    await settle();
    expect(polite().length).toBeGreaterThan(100);
    expect(polite()).not.toMatch(/g1[02-9ac-hj-np-z]{38}/);
  });

  it('break-it 7: "open gnoswap" is refused (INV-8)', async () => {
    chain();
    const user = renderAt('/apps');
    await say(user, 'open gnoswap');
    expect(assertive()).toBe('That app is not in the Earshot app list. Say apps to hear the list.');
  });

  it('A hears the app list; D before opening asks to open an app', async () => {
    chain();
    const user = renderAt('/apps');
    await user.keyboard('a');
    await settle();
    expect(polite()).toBe(
      '4 apps. 1, Earshot. 2, Tavern quest board. 3, Tavern Bets. 4, Gno names. Say open and the app name.',
    );
    await user.keyboard('d');
    await settle();
    expect(polite()).toBe('Open an app first. Say apps to hear the list.');
  });

  it('Escape while answering cancels and nothing is signed', async () => {
    chain();
    const adena = createFakeAdena();
    vi.stubGlobal('adena', adena);
    const user = renderAt('/apps');
    await connect(user);
    await say(user, 'open app 2');
    await say(user, 'what can i do');
    await say(user, 'number 2');
    await user.keyboard('{Escape}');
    await settle();
    expect(polite()).toBe('Cancelled. Nothing was sent.');
    await say(user, '3');
    expect(polite()).not.toContain('Accept quest on');
    expect(adena.DoContract).not.toHaveBeenCalled();
  });

  it('saying cancel while answering also cancels', async () => {
    chain();
    vi.stubGlobal('adena', createFakeAdena());
    const user = renderAt('/apps');
    await connect(user);
    await say(user, 'open quest board');
    await say(user, 'actions');
    await say(user, 'do 1');
    expect(polite()).toBe('Say or type the title.');
    await say(user, 'cancel');
    expect(polite()).toBe('Cancelled. Nothing was sent.');
  });

  it('a number with no such action asks again', async () => {
    chain();
    vi.stubGlobal('adena', createFakeAdena());
    const user = renderAt('/apps');
    await connect(user);
    await say(user, 'open quest board');
    await say(user, 'actions');
    await say(user, 'number 9');
    expect(polite()).toBe('There is no action with that number. Say what can I do.');
  });

  it('Try it reads apps and menus but will not start an action', async () => {
    chain();
    const user = renderAt('/try');
    await say(user, 'open quest board');
    expect(window.location.pathname).toBe('/try');
    await say(user, 'what can i do');
    expect(polite()).toMatch(/^Tavern quest board actions\./);
    await say(user, 'number 2');
    expect(polite()).toBe('Try it is read-only. Nothing can be signed or sent here.');
  });

  it('Phase 5: a bet asks for GNOT and sends exactly that', async () => {
    chain();
    const adena = createFakeAdena();
    vi.stubGlobal('adena', adena);
    const user = renderAt('/apps');
    await connect(user);
    await say(user, 'open tavern bets');
    await say(user, 'what can i do');
    await say(user, 'number 2');
    expect(polite()).toBe('Say the market id, as a whole number.');
    await say(user, '1');
    expect(polite()).toBe('Yes: yes or no?');
    await say(user, 'no');
    expect(polite()).toBe('How much GNOT should this send? Say an amount, or zero.');
    await say(user, 'lots');
    expect(polite()).toBe(
      'That is not an amount. How much GNOT should this send? Say an amount, or zero.',
    );
    await say(user, 'two point five GNOT');
    expect(polite()).toBe(
      'Bet on Tavern Bets, market id 1, yes: no, sending 2 point 5 GNOT. Say confirm or press Enter, twice. Escape cancels.',
    );
    await gap();
    await say(user, 'confirm');
    await gap();
    await say(user, 'confirm');
    expect(adena.DoContract.mock.calls[0][0].messages[0].value).toMatchObject({
      pkg_path: TAVERN_BETS_PATH,
      func: 'Bet',
      args: ['1', 'false'],
      send: '2500000ugnot',
    });
  });

  it('Phase 5: Gno names is read-only', async () => {
    chain();
    const user = renderAt('/apps');
    await say(user, 'open gno names');
    expect(polite()).toBe('Gno names. Say read the page.');
    await say(user, 'what can i do');
    expect(polite()).toBe(
      'Earshot only reads this app. Its actions are for the people who run Gno.',
    );
  });

  it('has no serious axe issues with a page and menu open', async () => {
    const axe = (await import('axe-core')).default;
    chain();
    const user = renderAt('/apps');
    await say(user, 'open quest board');
    await say(user, 'what can i do');
    const result = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(result.violations.filter((v) => ['serious', 'critical'].includes(v.impact))).toEqual([]);
  });
});
