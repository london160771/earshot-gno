import { ok, sentence } from './grammar.js';
import { takeNumber } from './numbers.js';

const CONTROL = Object.freeze({
  repeat: 'repeat',
  again: 'repeat',
  'say that again': 'repeat',
  slower: 'slower',
  'speak slower': 'slower',
  'slow down': 'slower',
  faster: 'faster',
  'speak faster': 'faster',
  'speed up': 'faster',
  stop: 'stop',
  pause: 'stop',
  quiet: 'stop',
  'be quiet': 'stop',
  cancel: 'cancel',
  'never mind': 'cancel',
  no: 'cancel',
  confirm: 'confirm',
  yes: 'confirm',
  'yes confirm': 'confirm',
  help: 'help',
  'what can i say': 'help',
});
const CHOOSE_WORDS = new Set(['choose', 'pick', 'option', 'number', 'do']);

export function control(words) {
  const action = CONTROL[sentence(words)];
  return action ? ok(`control.${action}`) : null;
}

export function choose(words) {
  const [first, ...rest] = words;
  if (!CHOOSE_WORDS.has(first) || rest.length === 0) return null;
  const number = takeNumber(rest);
  if (!number || number.rest.length > 0 || !/^\d+$/.test(number.value)) return null;
  return ok('control.choose', { index: Number(number.value) });
}

export function car(words) {
  const text = sentence(words);
  if (/^(exit|leave|close|stop) car mode$|^car mode off$/.test(text))
    return ok('car.toggle', { on: false });
  if (/^((start|open|enter) )?car mode( on)?$/.test(text)) return ok('car.toggle', { on: true });
  return null;
}

export function wallet(words) {
  const text = sentence(words);
  if (/^connect( (adena|my wallet|wallet))?$/.test(text)) return ok('wallet.connect');
  if (/^disconnect( (adena|my wallet|wallet))?$/.test(text)) return ok('wallet.disconnect');
  if (
    /^((read|hear|check|open) )?(my )?(wallet|balance)$|^(whats|what|what is) in my wallet$|^how much (gnot )?do i have$/.test(
      text,
    )
  )
    return ok('wallet.read');
  return null;
}
