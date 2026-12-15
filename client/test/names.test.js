import { describe, expect, it, vi } from 'vitest';
import { cleanAtName, parseUserData, resolveName } from '../src/gno/names.js';

const MOUL =
  '(&(struct{("g1manfred47kzduec920z88wfr64ylksmdcedlf5" .uverse.address),("moul" string),(false bool)} gno.land/r/sys/users.UserData) *gno.land/r/sys/users.UserData)\n(true bool)';
const NONE = '(nil *gno.land/r/sys/users.UserData)\n(false bool)';

describe('@names via r/sys/users (PRD §16 Gate 0 item 5, FR-PAY-003)', () => {
  it('parses ResolveName output as the testnet returns it', () => {
    expect(parseUserData(MOUL)).toEqual({
      address: 'g1manfred47kzduec920z88wfr64ylksmdcedlf5',
      name: 'moul',
    });
    expect(parseUserData(NONE)).toBeNull();
    expect(parseUserData(MOUL.replace('(false bool)}', '(true bool)}'))).toBeNull();
  });

  it.each([
    ['@Moul', 'moul'],
    ['ada_1', 'ada_1'],
    ['a"b', null],
    ['ab', null],
    ['', null],
  ])('cleans %j → %j', (text, name) => expect(cleanAtName(text)).toBe(name));

  it('resolves a name and refuses an unknown one with unknown_name', async () => {
    const client = {
      evaluate: vi.fn(async (_, expr) => (expr === 'ResolveName("moul")' ? MOUL : NONE)),
    };
    expect(await resolveName('@moul', client)).toBe('g1manfred47kzduec920z88wfr64ylksmdcedlf5');
    expect(client.evaluate).toHaveBeenCalledWith('gno.land/r/sys/users', 'ResolveName("moul")');
    await expect(resolveName('@nobody', client)).rejects.toMatchObject({
      envelope: { code: 'unknown_name' },
    });
    await expect(resolveName('@x")', client)).rejects.toMatchObject({
      envelope: { code: 'unknown_name' },
    });
    expect(client.evaluate).toHaveBeenCalledTimes(2);
  });
});
