import { GuideSection } from './GuideSection.jsx';

export function SightedGuide() {
  return (
    <section aria-labelledby="sighted-guide" className="guide">
      <h2 id="sighted-guide" tabIndex={-1}>
        Guide for sighted users
      </h2>
      <p>
        Earshot lets you use simple Gno apps by ear, so you can talk instead of tap while you cook,
        drive or walk. Everything has a button, and every button has a keyboard shortcut.
      </p>

      <GuideSection id="sighted-start" title="Get started">
        <ol>
          <li>Open Try it to hear Gno apps with no wallet.</li>
          <li>
            In Settings and help, switch to Built-in voice mode so Earshot speaks out loud. Screen
            reader mode is silent unless you use a screen reader.
          </li>
          <li>Pick light or dark theme from the menu or in Settings and help.</li>
        </ol>
      </GuideSection>

      <GuideSection id="sighted-safety" title="Safety">
        <ul>
          <li>Nothing is signed until you have heard the full action and said yes twice.</li>
          <li>Every read-back says how much GNOT is sent, even zero.</li>
          <li>Contacts you save in the Earshot realm are public on chain. Use nicknames.</li>
        </ul>
      </GuideSection>
    </section>
  );
}
