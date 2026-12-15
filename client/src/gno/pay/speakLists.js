import { spokenAddress } from '../speak/address.js';
import { spokenGnot } from '../speak/gnot.js';
import { namesByAddress } from './chainData.js';

export function contactsText(contacts, height) {
  if (contacts.length === 0)
    return 'You have no contacts yet. Say add contact, a name, and a g1 address.';
  const lines = contacts.map((c) => {
    const status = height >= c.payableFrom ? 'can be paid' : 'new, wait a few minutes';
    return `${c.name}, ${spokenAddress(c.address)}, ${status}.`;
  });
  const count = contacts.length === 1 ? '1 contact' : `${contacts.length} contacts`;
  return `You have ${count}. ${lines.join(' ')}`;
}

export function requestLine(request, contacts) {
  const names = namesByAddress(contacts);
  const who = names[request.from] ?? spokenAddress(request.from);
  const note = request.note ? ` for ${request.note}` : '';
  return `Request ${request.id}: ${who} asks you for ${spokenGnot(request.ugnot)}${note}.`;
}

export function requestsText(requests, contacts) {
  if (requests.length === 0) return 'No requests are waiting for you.';
  const count = requests.length === 1 ? '1 request is' : `${requests.length} requests are`;
  return `${count} waiting for you. ${requests.map((r) => requestLine(r, contacts)).join(' ')} Say pay request and the number.`;
}
