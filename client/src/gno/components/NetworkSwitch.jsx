import { ACTIVE_NETWORK, CHOOSABLE_NETWORKS, chooseNetwork } from '../networks.js';

export function NetworkSwitch() {
  if (CHOOSABLE_NETWORKS.length < 2) return null;
  return (
    <fieldset className="mode-fieldset">
      <legend>Gno network</legend>
      {CHOOSABLE_NETWORKS.map((network) => (
        <div key={network.key} className="radio-row">
          <input
            type="radio"
            id={`network-${network.key}`}
            name="gno-network"
            value={network.key}
            checked={ACTIVE_NETWORK.key === network.key}
            onChange={() => chooseNetwork(network.key)}
          />
          <label htmlFor={`network-${network.key}`}>{network.spokenName}</label>
        </div>
      ))}
      <p className="hint">Changing the network reloads Earshot.</p>
    </fieldset>
  );
}
