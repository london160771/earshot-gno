import { useApp } from '../appContext.js';
import { ScreenHeading } from '../components/ScreenHeading.jsx';
import { ThemeSwitch } from '../components/ThemeSwitch.jsx';
import { ShortcutList } from '../components/ShortcutList.jsx';
import { SPEECH_MODES } from '../core/speechModes.js';
import { NetworkSwitch } from '../gno/components/NetworkSwitch.jsx';

const MODE_OPTIONS = [
  {
    value: SPEECH_MODES.SCREEN_READER,
    label: 'Screen reader mode',
    hint: 'Your screen reader speaks. Earshot stays silent.',
  },
  {
    value: SPEECH_MODES.VOICE,
    label: 'Built-in voice mode',
    hint: 'Earshot speaks with its own voice.',
  },
];

export function SettingsScreen() {
  const { mode, changeMode } = useApp();
  return (
    <>
      <ScreenHeading>Settings and help</ScreenHeading>
      <p className="hint">Settings are kept only in this browser.</p>
      <fieldset className="mode-fieldset">
        <legend>Speech mode</legend>
        {MODE_OPTIONS.map((option) => (
          <div key={option.value} className="radio-row">
            <input
              type="radio"
              id={`mode-${option.value}`}
              name="speech-mode"
              value={option.value}
              checked={mode === option.value}
              onChange={() => changeMode(option.value)}
              aria-describedby={`mode-${option.value}-hint`}
            />
            <label htmlFor={`mode-${option.value}`}>{option.label}</label>
            <p id={`mode-${option.value}-hint`} className="hint">
              {option.hint}
            </p>
          </div>
        ))}
      </fieldset>
      <ThemeSwitch />
      <NetworkSwitch />
      <h2>Spending limit</h2>
      <p data-testid="daily-cap">Daily cap: not available yet. Every send is confirmed in Adena.</p>
      <h2>Keyboard shortcuts</h2>
      <ShortcutList />
    </>
  );
}
