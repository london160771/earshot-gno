import { useState } from 'react';
import { useApp } from '../../appContext.js';
import { isGnoAddress } from '../speak/address.js';

const BAD_ADDRESS = 'That is not a Gno address. It starts with g1 and has 40 characters.';

export function TryAddressForm() {
  const { tryTarget, setTryTarget, announce, wallet } = useApp();
  const [text, setText] = useState(tryTarget);
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const address = text.trim().toLowerCase();
    if (!isGnoAddress(address)) {
      setError(BAD_ADDRESS);
      return announce(BAD_ADDRESS, { assertive: true });
    }
    setError('');
    setTryTarget(address);
    wallet.hear(address);
  };

  return (
    <form className="command-form" onSubmit={submit} noValidate>
      <label htmlFor="try-address">Gno address to hear</label>
      <input
        id="try-address"
        type="text"
        autoComplete="off"
        spellCheck="false"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'try-address-error' : undefined}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {error && (
        <p id="try-address-error" className="hint">
          {error}
        </p>
      )}
      <div className="button-row">
        <button type="submit">Hear this address</button>
      </div>
    </form>
  );
}
