import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { WalletPanel } from '../gno/components/WalletPanel.jsx';

export function ListenScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Listen</ScreenHeading>
          <p className="lead">
            A Gno wallet you can talk to. Press K to connect Adena, W to hear your wallet, or
            question mark to hear the shortcuts.
          </p>
        </div>
      </div>
      <CommandBar />
      <div className="deck">
        <WalletPanel />
      </div>
    </>
  );
}
