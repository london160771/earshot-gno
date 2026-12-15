import { useApp } from '../../appContext.js';
import { addressEnding } from '../speak/address.js';

export function SidebarWallet() {
  const { wallet, tryMode, runCommand } = useApp();
  if (tryMode) return <p className="sidebar-wallet hint">Try it: no wallet needed.</p>;
  if (!wallet.account) {
    return (
      <div className="sidebar-wallet">
        <button type="button" className="wallet-connect" onClick={() => runCommand('connect')}>
          Connect Adena
        </button>
      </div>
    );
  }
  const ending = addressEnding(wallet.account.address);
  return (
    <div className="sidebar-wallet is-connected">
      <span className="wallet-dot" aria-hidden="true" />
      <span className="wallet-address mono" title={wallet.account.address}>
        <span className="visually-hidden">Connected, address ending </span>
        <span aria-hidden="true">g1…</span>
        {ending}
      </span>
      <button
        type="button"
        className="wallet-disconnect"
        aria-label="Disconnect wallet"
        title="Disconnect wallet"
        onClick={() => runCommand('disconnect')}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
      </button>
    </div>
  );
}
