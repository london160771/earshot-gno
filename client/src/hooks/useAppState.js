import { useMemo } from 'react';

export function useAppState({ announce, mode, setMode, tryMode }) {
  return useMemo(
    () => ({ announce, mode, changeMode: setMode, tryMode, awaitingConfirm: false }),
    [announce, mode, setMode, tryMode],
  );
}
