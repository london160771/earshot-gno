import { useState } from 'react';
import { useApp } from '../../appContext.js';
import { requestLine } from '../pay/speakLists.js';
import { addressEnding } from '../speak/address.js';

const COMMAND_FIELD = 'command-input';

function CommandForm({ id, title, fields, toCommand, submitLabel }) {
  const { runCommand } = useApp();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const submit = (event) => {
    event.preventDefault();
    runCommand(toCommand(values));
    document.getElementById(COMMAND_FIELD)?.focus();
  };
  return (
    <form className="command-form" onSubmit={submit} noValidate aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{title}</h3>
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={`${id}-${field.name}`}>{field.label}</label>
          <input
            id={`${id}-${field.name}`}
            type="text"
            inputMode={field.numeric ? 'decimal' : undefined}
            autoComplete="off"
            spellCheck="false"
            value={values[field.name]}
            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
          />
        </div>
      ))}
      <div className="button-row">
        <button type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}

export function ContactsPanel() {
  const { payData, runCommand } = useApp();
  const contacts = payData?.contacts ?? [];
  return (
    <section aria-labelledby="contacts-heading" className="panel">
      <h2 id="contacts-heading">Contacts</h2>
      <div className="button-row">
        <button type="button" onClick={() => runCommand('contacts')}>
          Hear contacts
        </button>
      </div>
      {contacts.length > 0 && (
        <ul className="page-lines">
          {contacts.map((c) => (
            <li key={c.name}>
              {c.name}, address ending <span className="mono">{addressEnding(c.address)}</span>,{' '}
              {payData.height >= c.payableFrom ? 'can be paid' : 'new, wait a few minutes'}
            </li>
          ))}
        </ul>
      )}
      <p className="hint">Contacts are public on chain. A nickname is safer than a real name.</p>
      <CommandForm
        id="add-contact"
        title="Add a contact"
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'address', label: 'Gno address (g1…)' },
        ]}
        toCommand={(v) => `add contact ${v.name} at ${v.address}`}
        submitLabel="Add contact"
      />
    </section>
  );
}

export function RequestsPanel() {
  const { payData, runCommand } = useApp();
  const requests = payData?.requests ?? [];
  const contacts = payData?.contacts ?? [];
  return (
    <section aria-labelledby="requests-heading" className="panel">
      <h2 id="requests-heading">Requests to you</h2>
      <div className="button-row">
        <button type="button" onClick={() => runCommand('requests')}>
          Hear requests
        </button>
      </div>
      {requests.length > 0 && (
        <ul className="page-lines">
          {requests.map((r) => (
            <li key={r.id}>
              {requestLine(r, contacts)}{' '}
              <button type="button" onClick={() => runCommand(`pay request ${r.id}`)}>
                Pay request {r.id}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SendAskPanel() {
  return (
    <section aria-labelledby="send-heading" className="panel">
      <h2 id="send-heading">Send or ask</h2>
      <CommandForm
        id="send"
        title="Send GNOT to a contact"
        fields={[
          { name: 'name', label: 'Contact name' },
          { name: 'amount', label: 'GNOT amount', numeric: true },
        ]}
        toCommand={(v) => `send ${v.amount} GNOT to ${v.name}`}
        submitLabel="Read back the send"
      />
      <CommandForm
        id="ask"
        title="Ask a contact for GNOT"
        fields={[
          { name: 'name', label: 'Contact name' },
          { name: 'amount', label: 'GNOT amount', numeric: true },
          { name: 'note', label: 'What for (optional, public)' },
        ]}
        toCommand={(v) => `ask ${v.name} for ${v.amount} GNOT${v.note ? ` for ${v.note}` : ''}`}
        submitLabel="Read back the ask"
      />
    </section>
  );
}
