export const SHORTCUTS = Object.freeze([
  { key: 'w', action: 'wallet.read', label: 'Hear your wallet' },
  { key: 'k', action: 'wallet.connect', label: 'Connect Adena' },
  { key: 'a', action: 'apps.list', label: 'Hear the app list' },
  { key: 'p', action: 'page.read', label: 'Read the open app page' },
  { key: 'd', action: 'actions.list', label: 'Hear what you can do in the open app' },
  { key: 's', action: 'pay.send', label: 'Send GNOT to a contact' },
  { key: 'q', action: 'requests.read', label: 'Hear requests to you' },
  { key: 'm', action: 'car.toggle', label: 'Car mode' },
  { key: '?', action: 'help.toggle', label: 'Hear the shortcut list' },
  { key: 'Enter', action: 'control.confirm', label: 'Confirm an action. Needed twice' },
  { key: 'Escape', action: 'control.stop', label: 'Stop speech, cancel, or close' },
]);

const TYPING_TAGS = new Set(['TEXTAREA', 'SELECT']);
const NON_TYPING_INPUTS = new Set(['radio', 'checkbox', 'range', 'button', 'submit', 'reset']);

function isTypingTarget(target) {
  if (!target) return false;
  if (target.isContentEditable || TYPING_TAGS.has(target.tagName)) return true;
  return target.tagName === 'INPUT' && !NON_TYPING_INPUTS.has(target.type);
}
const INTERACTIVE_TAGS = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);

function blocksEnter(target, repeat) {
  return repeat || Boolean(target && INTERACTIVE_TAGS.has(target.tagName));
}

const BY_KEY = new Map(SHORTCUTS.map((s) => [s.key, s]));

export function resolveShortcut({ key, ctrlKey, metaKey, altKey, target, repeat = false }) {
  if (ctrlKey || metaKey || altKey) return null;
  if (key === 'Enter' && blocksEnter(target, repeat)) return null;
  if (isTypingTarget(target) && key !== 'Escape') return null;
  const normalized = key.length === 1 ? key.toLowerCase() : key;
  return BY_KEY.get(normalized) ?? null;
}

export function shortcutHelpText() {
  const lines = SHORTCUTS.map((s) => `${spokenKey(s.key)}: ${s.label}.`);
  return `Shortcuts. ${lines.join(' ')}`;
}

export function spokenKey(key) {
  if (key === '?') return 'Question mark';
  if (key === 'Escape') return 'Escape';
  if (key === 'Enter') return 'Enter';
  return key.toUpperCase();
}
