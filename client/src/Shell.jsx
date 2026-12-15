import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppContext } from './appContext.js';
import { Banner } from './components/Banner.jsx';
import { Footer } from './components/Footer.jsx';
import { HelpPanel } from './components/HelpPanel.jsx';
import { LastSaid } from './components/LastSaid.jsx';
import { NavBar } from './components/NavBar.jsx';
import { SkipLink } from './components/SkipLink.jsx';
import { shortcutHelpText } from './core/shortcuts.js';
import { useAppState } from './hooks/useAppState.js';
import { useCommandRouter } from './hooks/useCommandRouter.js';
import { useVoiceInput } from './hooks/useVoiceInput.js';
import { isTryMode, matchRoute } from './routing/routes.js';
import { useAnnouncer } from './speech/announcerContext.js';
import { useShortcuts } from './useShortcuts.js';
import { useSidebar } from './hooks/useSidebar.js';
import { LogoMark } from './components/LogoMark.jsx';
import { ThemeSwitch } from './components/ThemeSwitch.jsx';
import { SidebarWallet } from './gno/components/SidebarWallet.jsx';

const LISTEN_PATH = '/';
const CAR_PATH = '/car';
const PAY_PATH = '/pay';
const COMMAND_FIELD = 'command-input';
const SEND_PROMPT = 'Send. Say or type, for example: send 5 GNOT to mum.';

export function Shell({ path, navigate, mode, setMode, rate, setRate }) {
  const { announce, stop, lastSaid } = useAnnouncer();
  const [helpOpen, setHelpOpen] = useState(false);
  const returnFocusRef = useRef(null);
  const firstRenderRef = useRef(true);
  const route = matchRoute(path);
  const tryMode = isTryMode(path);
  const { Screen } = route;
  const app = useAppState({ announce, mode, setMode, tryMode });

  useEffect(() => {
    document.title = `${route.title} · Earshot`;
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    document.querySelector('main h1')?.focus();
  }, [route]);

  const openHelp = useCallback(() => {
    returnFocusRef.current = document.activeElement;
    setHelpOpen(true);
    announce(shortcutHelpText());
  }, [announce]);

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    const target = returnFocusRef.current;
    if (target && document.contains(target)) target.focus();
  }, []);

  const runCommand = useCommandRouter({
    app,
    announce,
    stop,
    lastSaid,
    openHelp,
    navigate,
    path,
    rate,
    setRate,
  });
  const voice = useVoiceInput({ onHeard: runCommand, announce, stop });
  const context = useMemo(() => ({ ...app, runCommand, voice }), [app, runCommand, voice]);

  const onShortcut = useCallback(
    (shortcut) => {
      switch (shortcut.action) {
        case 'help.toggle':
          return helpOpen ? closeHelp() : openHelp();
        case 'control.stop':
          stop();
          if (helpOpen) closeHelp();
          if (!app.action.cancel()) app.browser.cancel();
          return;
        case 'car.toggle':
          return navigate(path === CAR_PATH ? LISTEN_PATH : CAR_PATH);
        case 'control.confirm':
          stop();
          return runCommand('confirm');
        case 'wallet.read':
          return runCommand('read my wallet');
        case 'requests.read':
          return runCommand('requests');
        case 'pay.send':
          if (path !== PAY_PATH) navigate(PAY_PATH);
          setTimeout(() => document.getElementById(COMMAND_FIELD)?.focus(), 0);
          return announce(SEND_PROMPT);
        case 'wallet.connect':
          return runCommand('connect');
        case 'apps.list':
          return runCommand('apps');
        case 'page.read':
          return runCommand('read the page');
        case 'actions.list':
          return runCommand('what can i do');
      }
    },
    [
      stop,
      helpOpen,
      openHelp,
      closeHelp,
      navigate,
      path,
      runCommand,
      app.action,
      app.browser,
      announce,
    ],
  );

  useShortcuts(onShortcut);
  const {
    open: menuOpen,
    toggle: toggleMenu,
    close: closeMenu,
    buttonRef,
    panelRef,
  } = useSidebar(path);

  return (
    <AppContext.Provider value={context}>
      <div className="app">
        <SkipLink />
        <header className="site-header">
          <div className="brand-row">
            <p className="brand">
              <LogoMark live={voice.listening} />
              <span className="brand-name">Earshot</span>
              <span className="brand-tagline">Gno apps, out loud</span>
            </p>
            <Banner tryMode={tryMode} />
            <button
              type="button"
              className="menu-button"
              ref={buttonRef}
              aria-expanded={menuOpen}
              aria-controls="sidebar"
              onClick={toggleMenu}
            >
              <span className="menu-lines" aria-hidden="true" />
              <span className="visually-hidden">Menu</span>
            </button>
          </div>
          <div id="sidebar" className={menuOpen ? 'sidebar is-open' : 'sidebar'} ref={panelRef}>
            <SidebarWallet />
            <NavBar path={path} navigate={navigate} />
            <div className="sidebar-footer">
              <ThemeSwitch compact />
              <p className="sidebar-hint">
                <kbd>?</kbd> Shortcuts
              </p>
            </div>
          </div>
          {menuOpen && (
            <button
              type="button"
              className="scrim"
              tabIndex={-1}
              aria-hidden="true"
              onClick={closeMenu}
            />
          )}
        </header>
        <div className="workspace">
          <main id="main" tabIndex={-1}>
            {helpOpen && <HelpPanel onClose={closeHelp} />}
            <Screen />
            <LastSaid />
          </main>
          <Footer />
        </div>
      </div>
    </AppContext.Provider>
  );
}
