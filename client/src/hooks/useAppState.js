import { useCallback, useEffect, useMemo, useState } from 'react';
import { useWallet } from '../gno/hooks/useWallet.js';
import { DEMO_ADDRESS } from '../gno/networks.js';

const NOT_CONNECTED = 'Adena is not connected. Press K to connect Adena.';

export function useAppState({ announce, mode, setMode, tryMode }) {
  const wallet = useWallet({ announce });
  const [tryTarget, setTryTarget] = useState(DEMO_ADDRESS);
  const { clear, hear, account } = wallet;

  useEffect(() => {
    clear();
  }, [tryMode, account, clear]);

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
      awaitingConfirm: false,
    }),
    [announce, mode, setMode, tryMode, wallet, hearCurrent, tryTarget],
  );
}
