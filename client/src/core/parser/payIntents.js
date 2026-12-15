import { ask, ok, sentence } from './grammar.js';
import { takeNumber } from './numbers.js';

const GNOT_WORDS = new Set(['gnot', 'gnots', 'nots', 'not']);
const GNO_ADDRESS = /^g1[02-9ac-hj-np-z]{38}$/;

function takeAmount(words) {
  if (words[0] === 'half') {
    const rest = words[1] === 'a' ? words.slice(2) : words.slice(1);
    return { value: '0.5', rest: dropGnot(rest) };
  }
  const number = takeNumber(words);
  if (!number) return null;
  return { value: number.value, rest: dropGnot(number.rest) };
}

function dropGnot(words) {
  return GNOT_WORDS.has(words[0]) ? words.slice(1) : words;
}

function nameFrom(words) {
  const name = sentence(words).trim();
  return name || null;
}

export function send(words) {
  if (words[0] !== 'send' && !(words[0] === 'pay' && words[1] !== 'request')) return null;
  const toAt = words.indexOf('to');
  const head = toAt === -1 ? words.slice(1) : words.slice(1, toAt);
  const amount = takeAmount(head);
  const name = toAt === -1 ? null : nameFrom(words.slice(toAt + 1));
  if (!amount || amount.rest.length > 0)
    return ask('pay.send', 'amount', 'Say the amount, for example: send 5 GNOT to mum.');
  if (!name) return ask('pay.send', 'name', 'Say who to send to, for example: send 5 GNOT to mum.');
  return ok('pay.send', { amount: amount.value, name });
}

export function askFor(words) {
  if (words[0] !== 'ask') return null;
  const forAt = words.indexOf('for');
  const name = forAt === -1 ? null : nameFrom(words.slice(1, forAt));
  if (!name) return ask('pay.ask', 'name', 'Say who to ask, for example: ask mum for 2 GNOT.');
  const amount = takeAmount(words.slice(forAt + 1));
  if (!amount)
    return ask('pay.ask', 'amount', 'Say the amount, for example: ask mum for 2 GNOT for lunch.');
  const rest = amount.rest[0] === 'for' ? amount.rest.slice(1) : amount.rest;
  return ok('pay.ask', { amount: amount.value, name, note: sentence(rest) });
}

export function requests(words) {
  const text = sentence(words);
  const pay = /^pay request (\S+)(?: with (.+))?$/.exec(text);
  if (pay) {
    const number = takeNumber([pay[1]]);
    if (!number || !/^\d+$/.test(number.value))
      return ask('requests.pay', 'id', 'Say the request number, for example: pay request 4.');
    if (!pay[2]) return ok('requests.pay', { id: Number(number.value) });
    const amount = takeAmount(pay[2].split(' '));
    if (!amount || amount.rest.length > 0)
      return ask('requests.pay', 'amount', 'Say the amount, for example: pay request 4.');
    return ok('requests.pay', { id: Number(number.value), amount: amount.value });
  }
  if (/^((read|hear|list|check) )?(my )?(payment )?requests$/.test(text))
    return ok('requests.read');
  return null;
}

export function contacts(words) {
  const text = sentence(words);
  if (/^((read|hear|list) )?(my )?contacts$/.test(text)) return ok('contacts.read');
  const remove = /^(remove|delete) contact (.+)$/.exec(text);
  if (remove) return ok('contacts.remove', { name: remove[2] });
  if (words[0] === 'add' && words[1] === 'contact') {
    const address = words.find((w) => GNO_ADDRESS.test(w));
    const atAt = words.indexOf('at');
    const spokenAt = atAt !== -1 && atAt === words.length - 2 ? `@${words[atAt + 1]}` : undefined;
    const atWord = words.find((w) => /^@\w/.test(w)) ?? (address ? undefined : spokenAt);
    const target = address ?? atWord;
    const nameEnd = atAt === -1 ? words.indexOf(target) : atAt;
    const name =
      nameFrom(words.slice(2, nameEnd === -1 ? undefined : nameEnd)) ?? atWord?.slice(1) ?? null;
    if (!name)
      return ask(
        'contacts.add',
        'name',
        'Say a name, for example: add contact Ada at @ada, or at a g1 address.',
      );
    if (address) return ok('contacts.add', { name, address });
    if (atWord) return ok('contacts.add', { name, atName: atWord.slice(1) });
    return ask('contacts.add', 'address', 'Say their @name, or type or paste the g1 address.');
  }
  return null;
}
