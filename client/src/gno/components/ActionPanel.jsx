import { useApp } from '../../appContext.js';

const STATE_TEXT = Object.freeze({
  READ_BACK: 'Waiting for your first confirm.',
  CONFIRM_1: 'Confirmed once. Confirm again to sign.',
  CONFIRM_2: 'Opening Adena.',
  SIGNING: 'Waiting for Adena.',
  SUBMITTED: 'Sent to the chain.',
  DONE: 'Done.',
  FAILED: 'Refused. Nothing was sent.',
  CANCELLED: 'Cancelled. Nothing was sent.',
});

export function ActionPanel() {
  const { action, runCommand } = useApp();
  const current = action.action;
  if (!current?.request) return null;
  return (
    <section aria-labelledby="action-heading" className="panel action-panel">
      <h2 id="action-heading">Hear it back</h2>
      <p className="read-back">{current.request.readBack}</p>
      <p className="hint" data-testid="action-state">
        {STATE_TEXT[current.state]}
      </p>
      {action.awaitingConfirm && (
        <div className="button-row">
          <button type="button" onClick={() => runCommand('confirm')}>
            Confirm
          </button>
          <button type="button" onClick={() => runCommand('cancel')}>
            Cancel
          </button>
        </div>
      )}
      {current.result?.hash && (
        <p>
          Transaction hash: <span className="mono tx-hash">{current.result.hash}</span>
        </p>
      )}
      {current.error && current.error.detail && (
        <p className="hint">
          Code: <span className="mono">{current.error.code}</span>
        </p>
      )}
    </section>
  );
}
