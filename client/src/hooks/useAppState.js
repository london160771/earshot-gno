import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAction } from '../gno/hooks/useAction.js';
import { useBrowser } from '../gno/hooks/useBrowser.js';
import { usePay } from '../gno/hooks/usePay.js';
import { useWallet } from '../gno/hooks/useWallet.js';
import { DEMO_ADDRESS } from '../gno/networks.js';

const NOT_CONNECTED = 'Adena is not connected. Press K to connect Adena.';

export function useAppState({ announce, mode, setMode, tryMode }) {
  const wallet = useWallet({ announce });
  const [tryTarget, setTryTarget] = useState(DEMO_ADDRESS);
  const { clear, hear, account } = wallet;
  const doneRef = useRef(null);
  const onDone = useCallback((request, tx) => doneRef.current?.(request, tx), []);
  const action = useAction({ announce, account, onDone });
  const pay = usePay({ announce, account, start: action.start });
  const browser = useBrowser({ announce, start: action.start });
  const { refresh, data: payData } = pay;
  const { cancel } = action;

  useEffect(() => {
    doneRef.current = () => refresh().catch(() => null);
  }, [refresh]);

  useEffect(() => {
    clear();
    cancel();
  }, [tryMode, account, clear, cancel]);

  const hearCurrent = useCallback(() => {
    if (tryMode) return hear(tryTarget);
    if (!account) return announce(NOT_CONNECTED);
    return hear(account.address);
  }, [tryMode, tryTarget, account, hear, announce]);

  return useMemo(
    () => ({
      announce,
      mode,
      changeMode: setMode,
      tryMode,
      wallet,
      hearCurrent,
      tryTarget,
      setTryTarget,
      action,
      pay,
      payData,
      browser,
      awaitingConfirm: action.awaitingConfirm,
    }),
    [
      announce,
      mode,
      setMode,
      tryMode,
      wallet,
      hearCurrent,
      tryTarget,
      action,
      pay,
      payData,
      browser,
    ],
  );
}
