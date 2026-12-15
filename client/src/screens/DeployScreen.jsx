import { useState } from 'react';
import { useApp } from '../appContext.js';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { spokenError } from '../core/errorEnvelope.js';
import { adena } from '../gno/adena.js';
import { ACTIVE_NETWORK, NETWORKS } from '../gno/networks.js';
import { REALM_NAME, realmFiles, realmPathFor } from '../gno/realmPackage.js';

export function DeployScreen() {
  const { announce } = useApp();
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('');
  const [result, setResult] = useState(null);
  const [target, setTarget] = useState(ACTIVE_NETWORK);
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
      await adena.ensureNetwork(target.chainId);
      report('Adena is open. Check the package path, then approve. Do not edit anything.');
      const tx = await adena.addPackage({
        creator: address,
        name: REALM_NAME,
        path,
        files: realmFiles(path),
      });
      setResult({ path, hash: tx.hash, network: target.spokenName });
      report(`Deployed to ${target.spokenName}. Transaction ${tx.hash}.`);
    });

  return (
    <>
      <ScreenHeading>Deploy the Earshot realm</ScreenHeading>
      <p className="lead">
        For the app owner. Uploads the Earshot realm to the network you pick, under your own address
        with Adena. Package paths are permanent.
      </p>
      <fieldset className="mode-fieldset">
        <legend>Deploy to</legend>
        {Object.values(NETWORKS).map((network) => (
          <div key={network.key} className="radio-row">
            <input
              type="radio"
              id={`deploy-${network.key}`}
              name="deploy-network"
              value={network.key}
              checked={target.key === network.key}
              onChange={() => setTarget(network)}
            />
            <label htmlFor={`deploy-${network.key}`}>
              {network.spokenName} ({network.chainId})
            </label>
          </div>
        ))}
      </fieldset>
      <div className="button-row">
        <button type="button" onClick={connect}>
          Connect Adena
        </button>
        <button type="button" onClick={deploy} disabled={!address}>
          Deploy to {target.spokenName}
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
          <dt>Network</dt>
          <dd>{result.network}</dd>
          <dt>Realm path</dt>
          <dd>{result.path}</dd>
          <dt>Transaction hash</dt>
          <dd>{result.hash}</dd>
        </dl>
      )}
    </>
  );
}
