import { CommandBar } from '../components/CommandBar.jsx';
import { ScreenHeading } from '../components/ScreenHeading.jsx';

export function TryScreen() {
  return (
    <>
      <div className="screen-intro">
        <div className="intro-copy">
          <ScreenHeading>Try it</ScreenHeading>
          <p className="lead">Read-only, no wallet needed. Nothing can be signed or sent here.</p>
        </div>
      </div>
      <CommandBar />
    </>
  );
}
