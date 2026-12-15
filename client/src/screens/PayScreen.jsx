import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { ActionPanel } from '../gno/components/ActionPanel.jsx';
import { ContactsPanel, RequestsPanel, SendAskPanel } from '../gno/components/PayPanels.jsx';
import { WalletPanel } from '../gno/components/WalletPanel.jsx';

export function PayScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Pay</ScreenHeading>
          <p className="lead">
            Pay people by the name you saved. Every payment is read back, and nothing is signed
            until you confirm twice. New contacts can be paid after a short wait.
          </p>
        </div>
      </div>
      <CommandBar />
      <ActionPanel />
      <div className="deck">
        <RequestsPanel />
        <SendAskPanel />
        <ContactsPanel />
        <WalletPanel />
      </div>
    </>
  );
}
