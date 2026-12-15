import { useState } from 'react';
import { useApp } from '../appContext.js';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { spokenError } from '../core/errorEnvelope.js';
import { adena } from '../gno/adena.js';
import { ACTIVE_NETWORK } from '../gno/networks.js';
import { REALM_NAME, realmFiles, realmPathFor } from '../gno/realmPackage.js';

export function DeployScreen() {
  const { announce } = useApp();
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('');
  const [result, setResult] = useState(null);
  const path = address ? realmPathFor(address) : '';

  const report = (text) => {
    setStatus(text);
    announce(text);
  };

  const run = async (step) => {
    try {
      await step();
    } catch (err) {
      report(err?.envelope ? spokenError(err.envelope) : 'Something went wrong. Nothing was sent.');
    }
  };

  const connect = () =>
    run(async () => {
      const account = await adena.connect();
      setAddress(account.address);
      report(`Connected. The realm will go to ${realmPathFor(account.address)}.`);
    });

  const deploy = () =>
    run(async () => {
      await adena.ensureNetwork(ACTIVE_NETWORK.chainId);
      report('Adena is open. Check the package path, then approve. Do not edit anything.');
      const tx = await adena.addPackage({
        creator: address,
        name: REALM_NAME,
        path,
        files: realmFiles(path),
      });
      setResult({ path, hash: tx.hash });
      report(`Deployed. Transaction ${tx.hash}.`);
    });

  return (
    <>
      <ScreenHeading>Deploy the Earshot realm</ScreenHeading>
      <p className="lead">
        For the app owner. Uploads the Earshot realm to {ACTIVE_NETWORK.spokenName} under your own
        address with Adena. Package paths are permanent.
      </p>
      <div className="button-row">
        <button type="button" onClick={connect}>
          Connect Adena
        </button>
        <button type="button" onClick={deploy} disabled={!address}>
          Deploy to {ACTIVE_NETWORK.spokenName}
        </button>
      </div>
      {path && (
        <dl className="guide-terms">
          <dt>Package path</dt>
          <dd>{path}</dd>
          <dt>Files</dt>
          <dd>
            {realmFiles(path)
              .map((f) => f.name)
              .join(', ')}
          </dd>
        </dl>
      )}
      {status && <p role="status">{status}</p>}
      {result && (
        <dl className="guide-terms">
          <dt>Realm path</dt>
          <dd>{result.path}</dd>
          <dt>Transaction hash</dt>
          <dd>{result.hash}</dd>
        </dl>
      )}
    </>
  );
}
