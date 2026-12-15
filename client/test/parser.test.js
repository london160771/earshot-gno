import { describe, expect, it } from 'vitest';
import { CONFIDENCE_THRESHOLD, parseCommand } from '../src/core/parser/parseCommand.js';
import { normalizeCommand } from '../src/core/parser/normalize.js';
import { parseNumberWords } from '../src/core/parser/numbers.js';
import fixture from './fixtures/parser-cases.json';

describe('parser — fixtures/parser-cases.json (PRD §11.1)', () => {
  it.each(fixture.cases.map((c) => [c.text, c]))('%j', (text, c) => {
    const result = parseCommand(text, { confidence: c.confidence ?? 1 });
    if (c.expect.status === 'ask') {
      expect(result).toMatchObject(c.expect);
      expect(result.prompt.length).toBeGreaterThan(0);
    } else {
      expect(result).toEqual(c.expect);
    }
  });

  it('uses the PRD confidence threshold of 0.75 (INV-3)', () => {
    expect(CONFIDENCE_THRESHOLD).toBe(0.75);
  });

  it('is deterministic', () => {
    for (const c of fixture.cases) {
      expect(parseCommand(c.text, { confidence: c.confidence ?? 1 })).toEqual(
        parseCommand(c.text, { confidence: c.confidence ?? 1 }),
      );
    }
  });
});

describe('numbers and normalisation', () => {
  it.each([
    [['fifteen'], '15'],
    [['one', 'point', 'five'], '1.5'],
    [['point', 'five'], '0.5'],
    [['two', 'hundred', 'and', 'fifty'], '250'],
    [['three', 'thousand'], '3000'],
    [['1.25'], '1.25'],
    [['one', 'point'], null],
  ])('%j → %s', (words, value) => expect(parseNumberWords(words)).toBe(value));

  it('keeps Gno addresses and @names exact and cleans speech', () => {
    expect(normalizeCommand('Pay g1manfred47kzduec920z88wfr64ylksmdcedlf5 now!')).toEqual([
      'pay',
      'g1manfred47kzduec920z88wfr64ylksmdcedlf5',
      'now',
    ]);
    expect(normalizeCommand('Add @Ada.')).toEqual(['add', '@ada']);
    expect(normalizeCommand('Send 1,500 GNOT, please')).toEqual(['send', '1500', 'gnot', 'please']);
  });
});
