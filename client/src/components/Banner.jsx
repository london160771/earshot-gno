import { ACTIVE_NETWORK, TRY_BANNER } from '../gno/networks.js';

export function Banner({ tryMode }) {
  return (
    <p className={tryMode ? 'banner banner-try' : 'banner banner-real'}>
      {tryMode ? TRY_BANNER : ACTIVE_NETWORK.banner}
    </p>
  );
}
