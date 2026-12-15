import { useCallback } from 'react';
import { spokenError } from '../core/errorEnvelope.js';
import { lowConfidencePrompt, parseCommand } from '../core/parser/parseCommand.js';
import { SPEECH_MODES } from '../core/speechModes.js';
import { stepRate } from './useVoiceRate.js';

const NOT_UNDERSTOOD = "I didn't get that. Say help.";
const NOTHING_TO_CONFIRM = 'There is nothing to confirm right now.';
const NOTHING_TO_CHOOSE = 'There is nothing to choose right now.';
const SCREEN_READER_RATE = 'In screen reader mode, your screen reader sets the speed.';
const CAR_PATH = '/car';
const TRY_READ_ONLY = 'Try it is read-only. Open Listen to connect Adena.';
const LISTEN_PATH = '/';

export function useCommandRouter({
  app,
  announce,
  stop,
  lastSaid,
  openHelp,
  navigate,
  rate,
  setRate,
}) {
  const changeRate = useCallback(
    (direction) => {
      if (app.mode === SPEECH_MODES.SCREEN_READER) return announce(SCREEN_READER_RATE);
      setRate(stepRate(rate, direction));
      announce(direction > 0 ? 'Speaking faster.' : 'Speaking slower.');
    },
    [app.mode, rate, setRate, announce],
  );

  const dispatch = useCallback(
    async ({ intent, slots }) => {
      switch (intent) {
        case 'wallet.read':
          return app.hearCurrent();
        case 'wallet.connect':
          return app.tryMode ? announce(TRY_READ_ONLY) : app.wallet.connect();
        case 'car.toggle':
          return navigate(slots.on ? CAR_PATH : LISTEN_PATH);
        case 'control.repeat':
          return announce(lastSaid || 'Nothing to repeat yet.');
        case 'control.slower':
          return changeRate(-1);
        case 'control.faster':
          return changeRate(1);
        case 'control.stop':
          return stop();
        case 'control.cancel':
          stop();
          return announce('Cancelled. Nothing was sent.');
        case 'control.confirm':
          return announce(NOTHING_TO_CONFIRM);
        case 'control.choose':
          return announce(NOTHING_TO_CHOOSE);
        case 'control.help':
          return openHelp();
        default:
          return announce(NOT_UNDERSTOOD);
      }
    },
    [app, announce, stop, lastSaid, openHelp, navigate, changeRate],
  );

  return useCallback(
    async (text, { confidence = 1 } = {}) => {
      const parsed = parseCommand(text, { confidence });
      if (parsed.status === 'not_understood') return announce(NOT_UNDERSTOOD);
      if (parsed.status === 'ask') return announce(parsed.prompt);
      if (parsed.status === 'low_confidence') return announce(lowConfidencePrompt(parsed.heard));
      try {
        await dispatch(parsed);
      } catch (err) {
        announce(err?.envelope ? spokenError(err.envelope) : 'Something went wrong. Try again.', {
          assertive: true,
        });
      }
    },
    [dispatch, announce],
  );
}
