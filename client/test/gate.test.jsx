import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.jsx';
import { QUEST_BOARD_PATH } from '../src/gno/apps.js';
import { installFakeRpc, okResponse } from './fakeRpc.js';

describe('/gate (PRD §16 Gate 0 item 1)', () => {
  it('fetches qrender, qfuncs and qdoc for the quest board and shows the raw results', async () => {
    const { calls } = installFakeRpc({
      [`vm/qrender ${QUEST_BOARD_PATH}:`]: okResponse('# Tavern Quest Board'),
      [`vm/qfuncs ${QUEST_BOARD_PATH}`]: okResponse('[{"FuncName":"AcceptQuest"}]'),
      [`vm/qdoc ${QUEST_BOARD_PATH}`]: okResponse('{"funcs":[]}'),
    });
    window.history.replaceState(null, '', '/gate');
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Run Gate 0 queries' }));
    await act(() => new Promise((r) => setTimeout(r, 20)));
    expect(calls).toEqual([
      `vm/qrender ${QUEST_BOARD_PATH}:`,
      `vm/qfuncs ${QUEST_BOARD_PATH}`,
      `vm/qdoc ${QUEST_BOARD_PATH}`,
    ]);
    expect(screen.getByText('# Tavern Quest Board')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /vm\/qfuncs: OK/ })).toBeTruthy();
  });

  it('is not in the main menu', () => {
    render(<App />);
    expect(screen.queryByRole('link', { name: 'Gate 0 checks' })).toBeNull();
  });
});
