import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';

export function ListenScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Listen</ScreenHeading>
          <p className="lead">
            A Gno wallet you can talk to. Listen, hear what you can do, say it, hear it back, and
            confirm twice. Press question mark to hear the shortcuts.
          </p>
        </div>
      </div>
      <CommandBar />
    </>
  );
}
