import { describe, expect, it } from 'vitest';
import { buildMenu } from '../src/gno/menu/buildMenu.js';
import { INPUT_KINDS, inputKind, parseInput, promptFor } from '../src/gno/menu/inputs.js';
import { menuText } from '../src/gno/menu/menuText.js';
import { planAppCall } from '../src/gno/menu/planCall.js';
import { actionLabel, actionSummary, paramLabel } from '../src/gno/menu/words.js';
import doc from './fixtures/questboard.qdoc.json';
import funcs from './fixtures/questboard.qfuncs.json';
import betsDoc from './fixtures/tavernbets.qdoc.json';
import betsFuncs from './fixtures/tavernbets.qfuncs.json';

const BOARD = { name: 'Tavern quest board', path: 'gno.land/r/x/tavernboard' };

describe('menu builder — quest board fixture (PRD §19, FR-VB-002)', () => {
  const menu = buildMenu({ doc, funcs });

  it('always builds the same numbered menu', () => {
    expect(menu).toMatchSnapshot();
  });

  it('offers only crossing actions, in source order, and hides cur realm', () => {
    expect(menu.items.map((i) => i.func)).toEqual([
      'PostQuest',
      'AcceptQuest',
      'CompleteQuest',
      'CancelQuest',
      'AbandonQuest',
    ]);
    expect(menu.items.every((i) => i.params.every((p) => p.type !== 'realm'))).toBe(true);
    expect(menu.unsupported).toBe(0);
  });

  it('reads the menu as one spoken list', () => {
    expect(menuText(BOARD.name, menu)).toBe(
      'Tavern quest board actions. 1, Post quest: pins a new quest to the board. 2, Accept quest: takes an open quest. 3, Complete quest: confirms an accepted quest is done and awards renown. 4, Cancel quest: calls a quest off the board. 5, Abandon quest: returns an accepted quest to the open board. Say number and the action.',
    );
  });

  it('reads back an action with every input and zero GNOT (INV-4)', () => {
    const item = menu.items[1];
    expect(planAppCall({ app: BOARD, item, values: ['3'] })).toEqual({
      pkgPath: BOARD.path,
      func: 'AcceptQuest',
      args: ['3'],
      sendUgnot: 0n,
      readBack:
        'Accept quest on Tavern quest board, quest id 3, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels.',
    });
  });

  it('refuses a call with missing inputs', () => {
    expect(() => planAppCall({ app: BOARD, item: menu.items[0], values: ['x'] })).toThrow();
  });

  it('drops functions the chain does not list as callable (fail closed)', () => {
    const only = buildMenu({ doc, funcs: funcs.filter((f) => f.FuncName === 'AcceptQuest') });
    expect(only.items.map((i) => i.func)).toEqual(['AcceptQuest']);
  });
});

describe('menu builder — Tavern Bets fixture (Phase 5)', () => {
  const menu = buildMenu({ doc: betsDoc, funcs: betsFuncs });
  const BETS = { name: 'Tavern Bets', path: 'gno.land/r/x/tavernbets' };

  it('always builds the same menu', () => {
    expect(menuText(BETS.name, menu)).toMatchSnapshot();
  });

  it('asks for GNOT only on the wager function', () => {
    expect(menu.items.filter((i) => i.asksCoins).map((i) => i.func)).toEqual(['Bet']);
  });

  it('reads back a bet with the GNOT it sends', () => {
    const bet = menu.items.find((i) => i.func === 'Bet');
    expect(
      planAppCall({ app: BETS, item: bet, values: ['1', 'true'], sendUgnot: 2_000_000n }),
    ).toMatchObject({
      args: ['1', 'true'],
      sendUgnot: 2_000_000n,
      readBack:
        'Bet on Tavern Bets, market id 1, yes: yes, sending 2 GNOT. Say confirm or press Enter, twice. Escape cancels.',
    });
  });
});

describe('menu building rules', () => {
  const func = (name, params, docText = '', extra = {}) => ({
    name,
    crossing: true,
    doc: docText,
    params: [{ name: 'cur', type: 'realm' }, ...params],
    line: '1',
    ...extra,
  });

  it('asks for coins when the doc says GNOT or ugnot is attached', () => {
    const { items } = buildMenu({
      doc: {
        funcs: [
          func(
            'Bet',
            [{ name: 'yes', type: 'bool' }],
            'Bet wagers the ugnot attached to this call.',
          ),
          func('Send', [], 'Send pays the GNOT attached to this call.'),
          func('Claim', [], 'Claim pays you.'),
        ],
      },
    });
    expect(items.map((i) => [i.func, i.asksCoins])).toEqual([
      ['Bet', true],
      ['Send', true],
      ['Claim', false],
    ]);
  });

  it('skips methods, lower-case and non-crossing functions, and counts unsupported inputs', () => {
    const menu = buildMenu({
      doc: {
        funcs: [
          func('Len', [], '', { type: 'byRenown' }),
          func('helper', []),
          { ...func('QuestCount', []), crossing: false },
          func('Odd', [{ name: 'list', type: '[]string' }]),
          func('Ok', [{ name: 'note', type: 'string' }]),
        ],
      },
    });
    expect(menu.items.map((i) => i.func)).toEqual(['Ok']);
    expect(menu.unsupported).toBe(1);
    expect(menuText('X', menu)).toBe(
      'X actions. 1, Ok: no description. 1 more action needs input Earshot cannot ask for. Say number and the action.',
    );
    expect(menuText('X', { items: [], unsupported: 0 })).toBe('X has no actions Earshot can do.');
  });

  it.each([
    ['AcceptQuest', 'Accept quest'],
    ['CreateMarket', 'Create market'],
    ['PayRequest', 'Pay request'],
  ])('%s → %s', (name, label) => expect(actionLabel(name)).toBe(label));

  it('names inputs in plain words', () => {
    expect(paramLabel('id', 'AcceptQuest')).toBe('quest id');
    expect(paramLabel('marketID', 'Bet')).toBe('market id');
    expect(paramLabel('rewardNote', 'PostQuest')).toBe('reward note');
    expect(actionSummary('Send', 'Send pays a contact.\n')).toBe('pays a contact.');
    expect(actionSummary('X', 'X runs after durationMinutes. More.')).toBe(
      'runs after duration minutes.',
    );
  });
});

describe('input typing (PRD §20)', () => {
  it.each([
    ['uint', INPUT_KINDS.NUMBER],
    ['int64', INPUT_KINDS.NUMBER],
    ['bool', INPUT_KINDS.YES_NO],
    ['string', INPUT_KINDS.TEXT],
    ['address', INPUT_KINDS.ADDRESS],
    ['[]string', null],
    ['float64', null],
  ])('%s → %s', (type, kind) => expect(inputKind(type)).toBe(kind));

  it.each([
    [INPUT_KINDS.NUMBER, 'three', { ok: true, value: '3' }],
    [INPUT_KINDS.NUMBER, '12', { ok: true, value: '12' }],
    [INPUT_KINDS.NUMBER, 'two point five', { ok: false, reason: 'That is not a whole number.' }],
    [INPUT_KINDS.NUMBER, 'abc', { ok: false, reason: 'That is not a whole number.' }],
    [INPUT_KINDS.YES_NO, 'Yes', { ok: true, value: 'true' }],
    [INPUT_KINDS.YES_NO, 'no', { ok: true, value: 'false' }],
    [INPUT_KINDS.YES_NO, 'maybe', { ok: false, reason: 'Please say yes or no.' }],
    [INPUT_KINDS.TEXT, '  Fix the well ', { ok: true, value: 'Fix the well' }],
    [INPUT_KINDS.TEXT, '  ', { ok: false, reason: 'That was empty.' }],
    [INPUT_KINDS.TEXT, 'x'.repeat(201), { ok: false, reason: 'That is too long.' }],
    [
      INPUT_KINDS.ADDRESS,
      'g1manfred47kzduec920z88wfr64ylksmdcedlf5',
      { ok: true, value: 'g1manfred47kzduec920z88wfr64ylksmdcedlf5' },
    ],
    [INPUT_KINDS.ADDRESS, '@ada', { ok: false, reason: 'That is not a g1 address.' }],
  ])('%s %j', (kind, text, result) => expect(parseInput(kind, text)).toEqual(result));

  it('asks each kind in plain words', () => {
    expect(promptFor({ kind: INPUT_KINDS.NUMBER, label: 'quest id' })).toBe(
      'Say the quest id, as a whole number.',
    );
    expect(promptFor({ kind: INPUT_KINDS.YES_NO, label: 'yes' })).toBe('Yes: yes or no?');
    expect(promptFor({ kind: INPUT_KINDS.TEXT, label: 'title' })).toBe('Say or type the title.');
    expect(promptFor({ kind: INPUT_KINDS.ADDRESS, label: 'addr' })).toBe(
      'Type or paste the addr, a g1 address.',
    );
  });
});
