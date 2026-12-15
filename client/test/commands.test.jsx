import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { createFakeRecognition } from './fakeSpeech.js';
import { createRecognizer } from '../src/speech/recognizer.js';

const settle = (ms = 80) => act(() => new Promise((r) => setTimeout(r, ms)));
const spoken = () => screen.getByTestId('live-polite').textContent;

function renderAt(path) {
  window.history.replaceState(null, '', path);
  return render(<App />);
}

async function typeCommand(user, text) {
  await user.type(screen.getByLabelText('Say or type a command'), text);
  await user.click(screen.getByRole('button', { name: 'Run command' }));
  await settle();
}

describe('typed commands', () => {
  it('help opens the shortcut list; unknown phrases ask for help', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await typeCommand(user, 'make me rich');
    expect(spoken()).toBe("I didn't get that. Say help.");
    await typeCommand(user, 'help');
    expect(screen.getByRole('region', { name: 'Keyboard shortcuts' })).toBeTruthy();
  });

  it('cancel says nothing was sent', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await typeCommand(user, 'cancel');
    expect(spoken()).toBe('Cancelled. Nothing was sent.');
  });

  it('slower in screen reader mode explains who sets the speed', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await typeCommand(user, 'slower');
    expect(spoken()).toBe('In screen reader mode, your screen reader sets the speed.');
  });
});

describe('voice input', () => {
  it('runs a confident spoken command', async () => {
    const { FakeRecognition } = createFakeRecognition({ transcript: 'car mode', confidence: 0.9 });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Speak a command' }));
    await settle();
    expect(window.location.pathname).toBe('/car');
    expect(screen.getByRole('button', { name: 'Tap and speak' })).toBeTruthy();
  });

  it('shows what it heard and the reply next to the button', async () => {
    const { FakeRecognition } = createFakeRecognition({ transcript: 'help me', confidence: 0.9 });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Speak a command' }));
    await settle();
    const feedback = screen.getByTestId('voice-feedback');
    expect(feedback.textContent).toContain('You said: help me');
    expect(feedback.textContent).toContain(`Earshot: ${spoken()}`);
    expect(feedback.textContent).toContain('Turn on built-in voice mode in Settings');
  });

  it('stops listening when the browser never answers', async () => {
    const { FakeRecognition } = createFakeRecognition({ silent: true });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const recognizer = createRecognizer(FakeRecognition, { timeoutMs: 20 });
    await expect(recognizer.listen()).rejects.toThrow('no-speech');
  });

  it('stops Earshot speaking before it listens', async () => {
    const cancel = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel });
    vi.stubGlobal('SpeechSynthesisUtterance', function Utterance(text) {
      this.text = text;
    });
    window.localStorage.setItem('earshot.speechMode', 'voice');
    const { FakeRecognition } = createFakeRecognition({ transcript: 'help', confidence: 0.9 });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Speak a command' }));
    await settle();
    expect(cancel).toHaveBeenCalled();
    window.localStorage.removeItem('earshot.speechMode');
  });

  it('explains a denied microphone', async () => {
    const { FakeRecognition } = createFakeRecognition({ error: 'not-allowed' });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: 'Speak a command' }));
    await settle();
    expect(screen.getByTestId('live-assertive').textContent).toBe(
      'Microphone permission was denied. Use the keys or type a command.',
    );
  });

  it('says plainly when the browser has no voice input (Firefox)', () => {
    renderAt('/car');
    expect(
      screen.getByText(
        'Voice input does not work in this browser. Use Chrome or Edge, or use the keys or type a command.',
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText('Say or type a command')).toBeTruthy();
  });
});

describe('car mode (FR-CAR-001)', () => {
  it('M opens and closes car mode', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.keyboard('m');
    expect(window.location.pathname).toBe('/car');
    await user.keyboard('m');
    expect(window.location.pathname).toBe('/');
  });

  it('exit car mode by voice command', async () => {
    const { FakeRecognition } = createFakeRecognition({ transcript: 'exit car mode' });
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    const user = userEvent.setup();
    renderAt('/car');
    await user.click(screen.getByRole('button', { name: 'Tap and speak' }));
    await settle();
    expect(window.location.pathname).toBe('/');
  });
});
