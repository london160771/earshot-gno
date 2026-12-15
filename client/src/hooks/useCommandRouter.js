import { useCallback } from 'react';
import { spokenError } from '../core/errorEnvelope.js';
import { normalizeCommand } from '../core/parser/normalize.js';
import { lowConfidencePrompt, parseCommand } from '../core/parser/parseCommand.js';
import { SPEECH_MODES } from '../core/speechModes.js';
import { stepRate } from './useVoiceRate.js';

const NOT_UNDERSTOOD = "I didn't get that. Say help.";
const NOTHING_TO_CONFIRM = 'There is nothing to confirm right now.';
const NOTHING_TO_CHOOSE = 'There is nothing to choose right now.';
const SCREEN_READER_RATE = 'In screen reader mode, your screen reader sets the speed.';
const CAR_PATH = '/car';
const TRY_READ_ONLY = 'Try it is read-only. Open Listen to connect Adena.';
const TRY_NO_PAY = 'Try it is read-only. Nothing can be signed or sent here.';
const NOT_CONNECTED = 'Adena is not connected. Press K to connect Adena.';
const PAY_PATH = '/pay';
const APPS_PATH = '/apps';
const TRY_PATH = '/try';
const STAY_PATHS = new Set([PAY_PATH, CAR_PATH]);
const APP_STAY_PATHS = new Set([APPS_PATH, CAR_PATH, TRY_PATH]);
const CANCEL_WORDS = new Set(['cancel', 'never mind', 'stop']);
const REPEAT_WORDS = new Set(['repeat', 'again', 'say that again']);
const LISTEN_PATH = '/';

export function useCommandRouter({
  app,
  announce,
  stop,
  lastSaid,
  openHelp,
  navigate,
  path,
  rate,
  setRate,
}) {
  const goToPay = useCallback(() => {
    if (!STAY_PATHS.has(path)) navigate(PAY_PATH);
  }, [path, navigate]);

  const goToApps = useCallback(() => {
    if (!APP_STAY_PATHS.has(path)) navigate(APPS_PATH);
  }, [path, navigate]);

  const choose = useCallback(
    (index) => {
      if (!app.browser.menu) return announce(NOTHING_TO_CHOOSE);
      if (app.tryMode) return announce(TRY_NO_PAY);
      if (!app.wallet.connected) return announce(NOT_CONNECTED);
      return app.browser.choose(index);
    },
    [app, announce],
  );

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
        case 'wallet.disconnect':
          return app.wallet.connected ? app.wallet.disconnect() : announce(NOT_CONNECTED);
        case 'pay.send':
        case 'pay.ask':
        case 'requests.pay':
        case 'requests.read':
        case 'contacts.read':
        case 'contacts.add':
        case 'contacts.remove':
          if (app.tryMode) return announce(TRY_NO_PAY);
          if (!app.wallet.connected) return announce(NOT_CONNECTED);
          goToPay();
          return app.pay.run(intent, slots);
        case 'apps.list':
          goToApps();
          return app.browser.list();
        case 'apps.open':
          goToApps();
          return app.browser.open(slots);
        case 'page.read':
          return app.browser.readPage();
        case 'actions.list':
          return app.browser.listActions();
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
          if (app.action.cancel()) return;
          return announce('Cancelled. Nothing was sent.');
        case 'control.confirm':
          return app.action.confirm() || announce(NOTHING_TO_CONFIRM);
        case 'control.choose':
          return choose(slots.index);
        case 'control.help':
          return openHelp();
        default:
          return announce(NOT_UNDERSTOOD);
      }
    },
    [app, announce, stop, lastSaid, openHelp, navigate, changeRate, goToPay, goToApps, choose],
  );

  return useCallback(
    async (text, { confidence = 1 } = {}) => {
      if (app.browser.pending) {
        const said = normalizeCommand(text).join(' ');
        if (CANCEL_WORDS.has(said)) return app.browser.cancel();
        if (REPEAT_WORDS.has(said)) return app.browser.repeatPrompt();
        try {
          return app.browser.answer(text);
        } catch (err) {
          return announce(spokenError(err?.envelope ?? { message: 'Something went wrong.' }), {
            assertive: true,
          });
        }
      }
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
    [dispatch, announce, app.browser],
  );
}
