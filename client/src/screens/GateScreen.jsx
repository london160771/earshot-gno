import { useState } from 'react';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { QUEST_BOARD_PATH } from '../gno/apps.js';
import { createRpc } from '../gno/rpc.js';

const QUERIES = Object.freeze([
  { id: 'qrender', label: 'vm/qrender', run: (rpc) => rpc.render(QUEST_BOARD_PATH, '') },
  { id: 'qfuncs', label: 'vm/qfuncs', run: (rpc) => rpc.abciQuery('vm/qfuncs', QUEST_BOARD_PATH) },
  { id: 'qdoc', label: 'vm/qdoc', run: (rpc) => rpc.abciQuery('vm/qdoc', QUEST_BOARD_PATH) },
]);

async function runAll(rpc) {
  const results = [];
  for (const query of QUERIES) {
    const started = performance.now();
    try {
      const text = await query.run(rpc);
      results.push({ ...query, ok: true, ms: Math.round(performance.now() - started), text });
    } catch (err) {
      const text = JSON.stringify(err?.envelope ?? String(err));
      results.push({ ...query, ok: false, ms: Math.round(performance.now() - started), text });
    }
  }
  return results;
}

export function GateScreen() {
  const [rpc] = useState(() => createRpc());
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setResults(await runAll(rpc));
    setRunning(false);
  };

  return (
    <>
      <ScreenHeading>Gate 0 checks</ScreenHeading>
      <p className="lead">
        Fetches the quest board from the Gno RPC in this browser, with no server in between.
      </p>
      <dl className="guide-terms">
        <dt>RPC</dt>
        <dd>{rpc.rpcUrl}</dd>
        <dt>Realm</dt>
        <dd>{QUEST_BOARD_PATH || 'No quest board on this network'}</dd>
      </dl>
      <button type="button" onClick={run} disabled={running || !QUEST_BOARD_PATH}>
        {running ? 'Running…' : 'Run Gate 0 queries'}
      </button>
      {results &&
        results.map((result) => (
          <section key={result.id} aria-labelledby={`gate-${result.id}`} className="panel">
            <h2 id={`gate-${result.id}`}>
              {result.label}: {result.ok ? 'OK' : 'FAILED'} in {result.ms} ms
            </h2>
            <pre className="gate-raw">{result.text}</pre>
          </section>
        ))}
    </>
  );
}
