import { describe, expect, it } from 'vitest';
import { SHORTCUTS, resolveShortcut, shortcutHelpText } from '../src/core/shortcuts.js';

const key = (k, extra = {}) => ({ key: k, target: { tagName: 'BODY' }, ...extra });

describe('shortcut map (PRD §11.1)', () => {
  it.each([
    ['w', 'wallet.read'],
    ['k', 'wallet.connect'],
    ['a', 'apps.list'],
    ['p', 'page.read'],
    ['d', 'actions.list'],
    ['s', 'pay.send'],
    ['q', 'requests.read'],
    ['m', 'car.toggle'],
    ['?', 'help.toggle'],
    ['Escape', 'control.stop'],
  ])('%s → %s', (k, action) => {
    expect(resolveShortcut(key(k)).action).toBe(action);
  });

  it('accepts upper case letters', () => {
    expect(resolveShortcut(key('M')).action).toBe('car.toggle');
  });

  it('has one action per key', () => {
    expect(new Set(SHORTCUTS.map((s) => s.key)).size).toBe(SHORTCUTS.length);
  });

  it('ignores keys with ctrl, meta or alt', () => {
    expect(resolveShortcut(key('m', { ctrlKey: true }))).toBeNull();
    expect(resolveShortcut(key('m', { metaKey: true }))).toBeNull();
    expect(resolveShortcut(key('m', { altKey: true }))).toBeNull();
  });

  it('ignores letters while typing, but Escape still works', () => {
    expect(resolveShortcut(key('m', { target: { tagName: 'INPUT' } }))).toBeNull();
    expect(
      resolveShortcut(key('m', { target: { tagName: 'DIV', isContentEditable: true } })),
    ).toBeNull();
    expect(resolveShortcut(key('Escape', { target: { tagName: 'TEXTAREA' } })).action).toBe(
      'control.stop',
    );
  });

  it('still works on radio buttons, checkboxes and sliders', () => {
    for (const type of ['radio', 'checkbox', 'range']) {
      expect(resolveShortcut(key('m', { target: { tagName: 'INPUT', type } })).action).toBe(
        'car.toggle',
      );
    }
    expect(resolveShortcut(key('m', { target: { tagName: 'INPUT', type: 'text' } }))).toBeNull();
  });

  it('ignores unknown keys', () => {
    expect(resolveShortcut(key('z'))).toBeNull();
  });

  it('uses Enter to confirm only away from controls and never on key repeat', () => {
    expect(resolveShortcut(key('Enter'))?.action).toBe('control.confirm');
    expect(resolveShortcut({ ...key('Enter'), repeat: true })).toBeNull();
    for (const tagName of ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA']) {
      expect(resolveShortcut({ ...key('Enter'), target: { tagName } })).toBeNull();
    }
  });

  it('builds a spoken help list naming every shortcut', () => {
    const text = shortcutHelpText();
    for (const s of SHORTCUTS) expect(text).toContain(s.label);
    expect(text).toContain('Question mark');
  });
});
