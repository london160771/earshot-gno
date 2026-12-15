import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import {
  CHOOSABLE_NETWORKS,
  DEFAULT_NETWORK,
  NETWORKS,
  pickNetwork,
  realmPathOn,
} from '../src/gno/networks.js';
import { ADDRESS, createFakeAdena } from './fakeAdena.js';

afterEach(() => vi.unstubAllGlobals());

describe('choosing a Gno network', () => {
  it('mainnet points at gnoland-1 and its public RPC', () => {
    expect(NETWORKS.mainnet).toMatchObject({
      chainId: 'gnoland-1',
      rpcUrl: 'https://rpc.gno.land',
      banner: 'REAL · GNO MAINNET',
    });
  });

  it('only offers networks where the Earshot realm is deployed', () => {
    expect(CHOOSABLE_NETWORKS.every((network) => realmPathOn(network))).toBe(true);
    expect(CHOOSABLE_NETWORKS.map((network) => network.key)).toEqual(['testnet']);
  });

  it('falls back to the default for an unknown or undeployed choice', () => {
    expect(pickNetwork('')).toBe(DEFAULT_NETWORK);
    expect(pickNetwork('devnet')).toBe(DEFAULT_NETWORK);
    expect(pickNetwork('mainnet')).toBe(DEFAULT_NETWORK);
    expect(pickNetwork('testnet')).toBe(NETWORKS.testnet);
  });

  it('hides the network switch while only one network has the realm', () => {
    window.history.replaceState(null, '', '/settings');
    render(<App />);
    expect(screen.queryByRole('group', { name: 'Gno network' })).toBeNull();
  });
});

describe('deploy page', () => {
  it('deploys to mainnet when mainnet is picked', async () => {
    const adena = createFakeAdena();
    vi.stubGlobal('adena', adena);
    window.history.replaceState(null, '', '/deploy');
    render(<App />);
    const user = userEvent.setup();
    const main = within(screen.getByRole('main'));
    await user.click(main.getByRole('radio', { name: 'Gno mainnet (gnoland-1)' }));
    await user.click(main.getByRole('button', { name: 'Connect Adena' }));
    await user.click(await main.findByRole('button', { name: 'Deploy to Gno mainnet' }));
    await main.findByText('Deployed to Gno mainnet. Transaction ABC123XYZ789.', {
      selector: '[role="status"]',
    });
    expect(adena.SwitchNetwork).toHaveBeenCalledWith('gnoland-1');
    const message = adena.DoContract.mock.calls[0][0].messages[0];
    expect(message.type).toBe('/vm.m_addpkg');
    expect(message.value.package.path).toBe(`gno.land/r/${ADDRESS}/earshot`);
    expect(message.value.package.files.map((f) => f.name)).toEqual(['earshot.gno', 'gnomod.toml']);
    expect(message.value.package.files[0].body).toContain('func DeclineRequest(');
  });
});
