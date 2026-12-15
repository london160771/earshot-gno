import { ok, sentence } from './grammar.js';
import { takeNumber } from './numbers.js';

export function apps(words) {
  const text = sentence(words);
  if (/^((list|hear|read|show) )?(the )?apps$/.test(text)) return ok('apps.list');
  if (/^(read|hear) (the |this )?page$|^read more$/.test(text)) return ok('page.read');
  if (/^what can i do( here)?$|^((hear|list|read) )?(the )?(actions|menu)$/.test(text))
    return ok('actions.list');
  if (words[0] !== 'open' || words.length < 2) return null;
  if (words[1] === 'app' && words.length > 2) {
    const number = takeNumber(words.slice(2));
    if (number && number.rest.length === 0 && /^\d+$/.test(number.value))
      return ok('apps.open', { index: Number(number.value) });
  }
  return ok('apps.open', { name: sentence(words.slice(1)) });
}
