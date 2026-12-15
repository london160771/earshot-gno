import { AppsScreen } from '../screens/AppsScreen.jsx';
import { CarScreen } from '../screens/CarScreen.jsx';
import { DeployScreen } from '../screens/DeployScreen.jsx';
import { DocsScreen } from '../screens/DocsScreen.jsx';
import { GateScreen } from '../screens/GateScreen.jsx';
import { ListenScreen } from '../screens/ListenScreen.jsx';
import { NotFoundScreen } from '../screens/NotFoundScreen.jsx';
import { PayScreen } from '../screens/PayScreen.jsx';
import { SettingsScreen } from '../screens/SettingsScreen.jsx';
import { TryScreen } from '../screens/TryScreen.jsx';

export const NAV_ROUTES = Object.freeze([
  { path: '/', title: 'Listen', Screen: ListenScreen },
  { path: '/apps', title: 'Apps', Screen: AppsScreen },
  { path: '/pay', title: 'Pay', Screen: PayScreen },
  { path: '/car', title: 'Car mode', Screen: CarScreen },
  { path: '/settings', title: 'Settings and help', Screen: SettingsScreen },
  { path: '/docs', title: 'Docs', Screen: DocsScreen },
  { path: '/try', title: 'Try it', Screen: TryScreen },
]);

const HIDDEN_ROUTES = Object.freeze([
  { path: '/gate', title: 'Gate 0 checks', Screen: GateScreen },
  { path: '/deploy', title: 'Deploy the Earshot realm', Screen: DeployScreen },
]);

const NOT_FOUND = { path: null, title: 'Page not found', Screen: NotFoundScreen };

export function matchRoute(path) {
  return [...NAV_ROUTES, ...HIDDEN_ROUTES].find((r) => r.path === path) ?? NOT_FOUND;
}

export function isTryMode(path) {
  return path === '/try';
}
