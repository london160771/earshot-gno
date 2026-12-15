import { useApp } from '../../appContext.js';

export function AppListPanel() {
  const { browser, runCommand } = useApp();
  return (
    <section aria-labelledby="app-list-heading" className="panel">
      <h2 id="app-list-heading">Apps</h2>
      <p className="hint">Earshot only opens the apps on this list.</p>
      <ul className="page-lines">
        {browser.apps.map((app, i) => (
          <li key={app.key}>
            <button type="button" onClick={() => runCommand(`open app ${i + 1}`)}>
              Open {app.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AppPagePanel() {
  const { browser, runCommand } = useApp();
  if (!browser.app || !browser.page) return null;
  return (
    <section aria-labelledby="app-page-heading" className="panel">
      <h2 id="app-page-heading">{browser.app.name}</h2>
      <p>{browser.page.summary}</p>
      <div className="button-row">
        <button type="button" onClick={() => runCommand('read the page')}>
          Read the page
        </button>
        <button type="button" onClick={() => runCommand('what can i do')}>
          What can I do
        </button>
      </div>
      <ul className="page-lines" aria-label="Page as Earshot reads it">
        {browser.page.sentences.map((line, i) => (
          <li key={`${i}-${line}`}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export function AppMenuPanel() {
  const { browser, runCommand } = useApp();
  if (!browser.menu) return null;
  return (
    <section aria-labelledby="app-menu-heading" className="panel">
      <h2 id="app-menu-heading">What you can do</h2>
      {browser.asking && (
        <p className="read-back" data-testid="app-question">
          {browser.asking} Answer in the command box.
        </p>
      )}
      <ol className="page-lines">
        {browser.menu.items.map((item) => (
          <li key={item.func}>
            <button type="button" onClick={() => runCommand(`number ${item.number}`)}>
              {item.label}
            </button>{' '}
            {item.summary}
          </li>
        ))}
      </ol>
    </section>
  );
}
