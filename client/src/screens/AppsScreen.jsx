import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { ActionPanel } from '../gno/components/ActionPanel.jsx';
import { AppListPanel, AppMenuPanel, AppPagePanel } from '../gno/components/AppPanels.jsx';

export function AppsScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Apps</ScreenHeading>
          <p className="lead">
            Open a Gno app, hear its page, then hear what you can do. Each action is read back, with
            the GNOT it sends, and nothing is signed until you confirm twice.
          </p>
        </div>
      </div>
      <CommandBar />
      <ActionPanel />
      <div className="deck">
        <AppMenuPanel />
        <AppPagePanel />
        <AppListPanel />
      </div>
    </>
  );
}
