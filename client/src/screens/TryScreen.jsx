import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { AppListPanel, AppMenuPanel, AppPagePanel } from '../gno/components/AppPanels.jsx';
import { TryAddressForm } from '../gno/components/TryAddressForm.jsx';
import { WalletPanel } from '../gno/components/WalletPanel.jsx';
import { DEMO_ADDRESS } from '../gno/networks.js';

export function TryScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Try it</ScreenHeading>
          <p className="lead">
            Read-only, no wallet needed. Nothing can be signed or sent here. Hear the GNOT and the
            Earshot page of any Gno address, or open an app and hear what it can do.{' '}
            {DEMO_ADDRESS ? 'The demo address is ready. Press W to hear it.' : 'Paste an address.'}
          </p>
          <TryAddressForm />
        </div>
      </div>
      <CommandBar />
      <div className="deck">
        <WalletPanel />
        <AppPagePanel />
        <AppMenuPanel />
        <AppListPanel />
      </div>
    </>
  );
}
