import { describe, expect, it, vi } from 'vitest';
import { createAdena, sendText } from '../src/gno/adena.js';
import { realmFiles, realmPathFor } from '../src/gno/realmPackage.js';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';

describe('Adena edge (FR-WAL-001, FR-WAL-002)', () => {
  it('connects and reads the address and chain', async () => {
    const fake = createFakeAdena();
    const adena = createAdena(() => fake);
    expect(await adena.connect()).toEqual({ address: ADDRESS, chainId: 'onyx-1' });
    expect(fake.AddEstablish).toHaveBeenCalledWith('Earshot');
  });

  it('reads the current account without asking to connect', async () => {
    const fake = createFakeAdena();
    const adena = createAdena(() => fake);
    expect(await adena.current()).toEqual({ address: ADDRESS, chainId: 'onyx-1' });
    expect(fake.AddEstablish).not.toHaveBeenCalled();
  });

  it('watches account and network changes when Adena offers On', () => {
    const fake = { ...createFakeAdena(), On: vi.fn(() => true) };
    const onChange = vi.fn();
    expect(createAdena(() => fake).watch(onChange)).toBe(true);
    expect(fake.On.mock.calls.map(([name]) => name)).toEqual(['changedAccount', 'changedNetwork']);
    fake.On.mock.calls[1][1]('NETWORK_CHANGED');
    expect(onChange).toHaveBeenCalledWith('changedNetwork');
    expect(createAdena(() => createFakeAdena()).watch(onChange)).toBe(false);
  });

  it('says plainly when Adena is missing', async () => {
    const adena = createAdena(() => undefined);
    expect(adena.available()).toBe(false);
    await expect(adena.connect()).rejects.toMatchObject({ envelope: { code: 'adena_missing' } });
  });

  it('switches network when Adena is on another chain', async () => {
    const fake = createFakeAdena({ chainId: 'gnoland-1' });
    await createAdena(() => fake).ensureNetwork('onyx-1');
    expect(fake.SwitchNetwork).toHaveBeenCalledWith('onyx-1');
  });

  it('reports wrong_network when the switch fails', async () => {
    const fake = createFakeAdena({ chainId: 'gnoland-1' });
    fake.SwitchNetwork = async () => ({ status: 'failure', type: 'UNADDED_NETWORK' });
    await expect(createAdena(() => fake).ensureNetwork('onyx-1')).rejects.toMatchObject({
      envelope: { code: 'wrong_network' },
    });
  });

  it('sends one /vm.m_call with the GNOT as ugnot and string args', async () => {
    const fake = createFakeAdena();
    const tx = await createAdena(() => fake).call({
      caller: ADDRESS,
      pkgPath: 'gno.land/r/x/earshot',
      func: 'PayRequest',
      args: [4, 'mum'],
      sendUgnot: 2_500_000n,
    });
    expect(tx.hash).toBe('ABC123XYZ789');
    expect(fake.DoContract).toHaveBeenCalledWith({
      memo: '',
      messages: [
        {
          type: '/vm.m_call',
          value: {
            caller: ADDRESS,
            send: '2500000ugnot',
            pkg_path: 'gno.land/r/x/earshot',
            func: 'PayRequest',
            args: ['4', 'mum'],
            max_deposit: '',
          },
        },
      ],
    });
  });

  it('sends nothing extra when zero GNOT is attached', () => {
    expect(sendText(0n)).toBe('');
    expect(sendText(1n)).toBe('1ugnot');
  });

  it('maps a rejection in Adena to wallet_rejected', async () => {
    const fake = createFakeAdena({
      contract: async () => ({ status: 'failure', type: 'TRANSACTION_REJECTED' }),
    });
    const adena = createAdena(() => fake);
    await expect(
      adena.call({ caller: ADDRESS, pkgPath: 'p', func: 'F', args: [], sendUgnot: 0n }),
    ).rejects.toMatchObject({ envelope: { code: 'wallet_rejected' } });
  });

  it('maps a realm panic in a failed transaction to its code', async () => {
    const fake = createFakeAdena({
      contract: async () => ({
        status: 'failure',
        type: 'TRANSACTION_FAILED',
        message: 'VM call panic: NEW_CONTACT_WAIT',
      }),
    });
    await expect(
      createAdena(() => fake).call({
        caller: ADDRESS,
        pkgPath: 'p',
        func: 'Send',
        args: ['support'],
        sendUgnot: 1n,
      }),
    ).rejects.toMatchObject({ envelope: { code: 'NEW_CONTACT_WAIT' } });
  });

  it('builds the realm package under the owner address', async () => {
    const path = realmPathFor(ADDRESS);
    expect(path).toBe(`gno.land/r/${ADDRESS}/earshot`);
    const files = realmFiles(path);
    const names = files.map((f) => f.name);
    expect(names).toEqual(['earshot.gno', 'gnomod.toml']);
    expect(names).toEqual([...names].sort());
    expect(files[1].body).toBe(`module = "${path}"\ngno = "0.9"\n`);
    expect(files[0].body).toContain('func PayRequest(cur realm, id int, name string)');
    const fake = createFakeAdena();
    await createAdena(() => fake).addPackage({ creator: ADDRESS, name: 'earshot', path, files });
    expect(fake.DoContract.mock.calls[0][0].messages[0]).toMatchObject({
      type: '/vm.m_addpkg',
      value: { creator: ADDRESS, package: { name: 'earshot', path, files } },
    });
  });
});
