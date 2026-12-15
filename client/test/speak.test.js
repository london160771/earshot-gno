import { describe, expect, it } from 'vitest';
import { isGnoAddress, spokenAddress } from '../src/gno/speak/address.js';
import { cleanPage, speakInline } from '../src/gno/speak/cleanPage.js';
import { displayGnot, parseGnot, spokenGnot } from '../src/gno/speak/gnot.js';
import { localizeTimes } from '../src/gno/speak/time.js';
import questBoardPage from './fixtures/questboard.render.md?raw';
import tavernBetsPage from './fixtures/tavernbets.render.md?raw';

const ADDRESS = 'g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u';

describe('GNOT words (INV-1)', () => {
  it.each([
    [5_000_000n, '5 GNOT', '5 GNOT'],
    [2_500_000n, '2 point 5 GNOT', '2.5 GNOT'],
    [1_230_000n, '1 point 2 3 GNOT', '1.23 GNOT'],
    [1n, '0 point 0 0 0 0 0 1 GNOT', '0.000001 GNOT'],
    [0n, 'zero GNOT', '0 GNOT'],
  ])('%s ugnot', (ugnot, spoken, shown) => {
    expect(spokenGnot(ugnot)).toBe(spoken);
    expect(displayGnot(ugnot)).toBe(shown);
  });

  it.each([
    ['5', 5_000_000n],
    ['2.5', 2_500_000n],
    ['0.000001', 1n],
    ['0.0000001', null],
    ['-1', null],
    ['1e3', null],
    ['', null],
  ])('parseGnot(%j) is exact BigInt', (text, ugnot) => expect(parseGnot(text)).toBe(ugnot));
});

describe('address words', () => {
  it('uses @name when known, else the spelled ending', () => {
    expect(spokenAddress(ADDRESS, { [ADDRESS]: 'barkeep' })).toBe('@barkeep');
    expect(spokenAddress(ADDRESS)).toBe('address ending e q 0 u');
    expect(isGnoAddress(ADDRESS)).toBe(true);
    expect(isGnoAddress('g1short')).toBe(false);
  });
});

describe('page cleanup (PRD §11.2)', () => {
  it('drops link URLs and images, keeps link text', () => {
    expect(speakInline('See [the board](https://x.y/z) ![logo](a.png) **now**')).toBe(
      'See the board now',
    );
  });

  it('says ugnot and GNOT amounts as words', () => {
    expect(speakInline('Pool: 1.000000 GNOT, fee 2500000ugnot, 1,000,000 ugnot')).toBe(
      'Pool: 1 GNOT, fee 2 point 5 GNOT, 1 GNOT',
    );
  });

  it('turns UTC times into the listener time', () => {
    expect(localizeTimes('Deadline: 2026-11-27 03:31 UTC', 'Africa/Lagos')).toBe(
      'Deadline: 27 November 2026 at 4:31 am',
    );
  });

  it('turns a table into a count, then rows', () => {
    const page = cleanPage('# T\n\n## Scores\n\n| who | pts |\n|---|---|\n| ada | 3 |');
    expect(page.sentences).toEqual(['T.', 'Scores.', 'Table with 2 rows.', 'who, pts.', 'ada, 3.']);
  });

  it('fixture: the saved quest board page always gives the same speech (PRD §19)', () => {
    const page = cleanPage(questBoardPage, { timeZone: 'UTC' });
    expect(page.summary).toBe(
      'Tavern Quest Board. Open quests: 1. Quests in progress: none. Completed quests: 1. Renown leaderboard: 1.',
    );
    expect(page.sentences).toMatchSnapshot();
    expect(page.sentences.join(' ')).not.toMatch(/g1[0-9a-z]{38}/);
  });

  it('fixture: Tavern Bets reads amounts and times in words', () => {
    const page = cleanPage(tavernBetsPage, { timeZone: 'UTC' });
    expect(page.summary).toBe('Tavern Bets. 8 sections.');
    expect(page.sentences).toContain('YES pool: 1 GNOT (1 bets).');
    expect(page.sentences).toContain('Deadline: 27 November 2026 at 3:31 am.');
  });
});
