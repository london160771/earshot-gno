import { ShortcutList } from '../ShortcutList.jsx';
import { GuideSection } from './GuideSection.jsx';
import { VoiceExampleList } from './VoiceExampleList.jsx';

export function BlindGuide() {
  return (
    <section aria-labelledby="blind-guide" className="guide">
      <h2 id="blind-guide" tabIndex={-1}>
        Guide for blind and screen reader users
      </h2>
      <p>
        Earshot works fully from the keyboard and by voice. You never need to see the screen. Every
        page starts with a level 1 heading, and the first Tab stop is a Skip to main content link.
      </p>

      <GuideSection id="blind-flow" title="How every action works">
        <ol>
          <li>Listen: Earshot reads the app or your wallet.</li>
          <li>Hear what you can do: Earshot reads a numbered list of actions.</li>
          <li>Say it: pick an action and answer each question.</li>
          <li>Hear it back: Earshot reads the whole action, including the GNOT it sends.</li>
          <li>Confirm twice: only then does Adena open to sign. Escape cancels at any step.</li>
        </ol>
      </GuideSection>

      <GuideSection id="blind-speech-modes" title="Screen reader mode or built-in voice mode">
        <p>Choose one in Settings and help. Earshot starts in screen reader mode.</p>
        <dl className="guide-terms">
          <dt>Screen reader mode</dt>
          <dd>
            Earshot never speaks with its own voice. Every message goes to a live region, so your
            screen reader reads it in your usual voice and speed.
          </dd>
          <dt>Built-in voice mode</dt>
          <dd>
            Earshot speaks every message itself. Say &ldquo;slower&rdquo; or &ldquo;faster&rdquo; to
            change its speed, and &ldquo;repeat&rdquo; to hear the last message again.
          </dd>
        </dl>
      </GuideSection>

      <GuideSection id="blind-keys" title="Keyboard shortcuts">
        <p>
          Single keys work anywhere except while you type in a text field. Escape works everywhere.
        </p>
        <ShortcutList />
      </GuideSection>

      <GuideSection id="blind-voice" title="Voice commands">
        <p>
          Press Speak a command, or go to Car mode and press the big button, then speak. You can
          also type any of these into the command box and press Enter. Earshot uses fixed rules, not
          AI. If it is not sure, it asks again instead of guessing. Voice input works in Chrome,
          Edge and Safari, not Firefox or Brave.
        </p>
        <VoiceExampleList />
      </GuideSection>

      <GuideSection id="blind-apps" title="Using Gno apps">
        <p>
          Press A to hear the app list, then say &ldquo;open quest board&rdquo;. Press P to hear the
          page, with long g1 addresses shortened. Press D to hear what you can do: a numbered list
          made from the app&rsquo;s own action list on chain. Say &ldquo;number 2&rdquo;, answer
          each question, then hear it back and confirm twice. When an action sends GNOT, like a bet,
          Earshot asks how much. Earshot only opens apps on its list: Earshot, the Tavern quest
          board, Tavern Bets and Gno names (read only).
        </p>
      </GuideSection>

      <GuideSection id="blind-pay" title="Paying people">
        <p>
          Open Pay. Save a contact first, with a name and their g1 address or their Gno @name, for
          example &ldquo;add contact Ada at @ada&rdquo;. Contacts are public on chain, so a nickname
          is safer than a real name. A new contact can be paid after about 10 minutes, which
          protects you from a swapped address. Then say &ldquo;send 5 GNOT to mum&rdquo;. Earshot
          reads back the name, when you saved it, the last four characters of the address and the
          GNOT. Press Q to hear requests addressed to you, then say &ldquo;pay request&rdquo; and
          the number.
        </p>
      </GuideSection>

      <GuideSection id="blind-adena" title="The Adena pop-up">
        <p>
          Earshot reads everything back before Adena opens. In the Adena pop-up, do not edit any
          field. If you edit one, Adena replaces Approve with a Hold button that needs a mouse.
          Earshot never asks for your seed phrase or private key.
        </p>
      </GuideSection>
    </section>
  );
}
