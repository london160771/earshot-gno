import { useApp } from '../../appContext.js';
import { addressEnding } from '../speak/address.js';

export function WalletPanel() {
  const { wallet, hearCurrent, tryMode, tryTarget } = useApp();
  const target = tryMode ? tryTarget : wallet.account?.address;
  const data = wallet.wallet;
  return (
    <section aria-labelledby="wallet-heading" className="panel">
      <h2 id="wallet-heading">{tryMode ? 'Hear any Gno address' : 'Your wallet'}</h2>
      {!tryMode && !wallet.connected && (
        <p className="hint">Connect Adena to hear your GNOT and your Earshot page.</p>
      )}
      <div className="button-row">
        {!tryMode && !wallet.connected && (
          <button type="button" onClick={wallet.connect}>
            Connect Adena
          </button>
        )}
        <button type="button" onClick={hearCurrent} disabled={!target || wallet.reading}>
          {wallet.reading ? 'Reading…' : 'Hear wallet'}
        </button>
      </div>
      {target && (
        <p className="hint">
          Address ending <span className="mono">{addressEnding(target)}</span>
        </p>
      )}
      {data && (
        <div data-testid="wallet-readout">
          <p className="balance">{wallet.balanceText}</p>
          {data.sentences.length > 0 && (
            <ul className="page-lines">
              {data.sentences.map((line, index) => (
                <li key={`${index}-${line}`}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
