import { GnoError, gnoError } from '../errors.js';
import { isGnoAddress, spokenAddress } from '../speak/address.js';
import { spokenGnot } from '../speak/gnot.js';
import { agoWords } from './agoWords.js';

export const FEE_RESERVE_UGNOT = 1_000_000n;
export const CONFIRM_PROMPT = 'Say confirm or press Enter, twice. Escape cancels.';
const MAX_NAME_LENGTH = 30;
const NAME_PATTERN = /^[a-z0-9 ._-]+$/;

function fail(code) {
  throw new GnoError(gnoError(code));
}

export function readBack(parts, sendUgnot, after = []) {
  const action = [...parts, `sending ${spokenGnot(sendUgnot)}`].join(', ');
  return [`${action}.`, ...after.map((line) => `${line}.`), CONFIRM_PROMPT].join(' ');
}

function theirNote(note, name) {
  const text = note.trim().replace(/[.\s]+$/, '');
  return text ? [`Their note, written by ${name}: ${text}`] : [];
}

export function cleanContactName(name) {
  const clean = String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!clean || clean.length > MAX_NAME_LENGTH || !NAME_PATTERN.test(clean)) fail('BAD_NAME');
  return clean;
}

function findContact(contacts, name) {
  const contact = contacts.find((c) => c.name === cleanContactName(name));
  if (!contact) fail('UNKNOWN_CONTACT');
  return contact;
}

function call(ctx, func, args, sendUgnot, text, extra = {}) {
  if (!ctx.realmPath) fail('realm_not_set');
  return { pkgPath: ctx.realmPath, func, args, sendUgnot, readBack: text, ...extra };
}

function checkBalance(ctx, sendUgnot) {
  if (sendUgnot + FEE_RESERVE_UGNOT > ctx.balance) fail('insufficient_balance');
}

export function planSend(ctx, { name, ugnot }) {
  const contact = findContact(ctx.contacts, name);
  if (ugnot <= 0n) fail('NO_AMOUNT');
  checkBalance(ctx, ugnot);
  const saved = agoWords(ctx.height - contact.savedAt, ctx.secondsPerBlock);
  return call(
    ctx,
    'Send',
    [contact.name],
    ugnot,
    readBack(
      [`Send to ${contact.name} on Earshot`, `saved ${saved}`, spokenAddress(contact.address)],
      ugnot,
    ),
    { contactName: contact.name },
  );
}

export function planAsk(ctx, { name, ugnot, note }) {
  const contact = findContact(ctx.contacts, name);
  if (ugnot <= 0n) fail('BAD_AMOUNT');
  const forNote = note ? ` for ${note}` : '';
  return call(
    ctx,
    'Ask',
    [contact.name, ugnot.toString(), note ?? ''],
    0n,
    readBack([`Ask ${contact.name} on Earshot for ${spokenGnot(ugnot)}${forNote}`], 0n),
  );
}

export function planPayRequest(ctx, { id, ugnot }) {
  const request = ctx.requests.find((r) => r.id === id);
  if (!request) fail('NOT_YOURS_OR_PAID');
  const asker = ctx.contacts.find((c) => c.address === request.from);
  if (!asker) fail('asker_not_contact');
  const sendUgnot = ugnot ?? request.ugnot;
  checkBalance(ctx, sendUgnot);
  const parts = [`Pay request ${id} on Earshot: ${asker.name} asks ${spokenGnot(request.ugnot)}`];
  if (sendUgnot !== request.ugnot) parts.push('this is not the amount asked');
  const text = readBack(parts, sendUgnot, theirNote(request.note ?? '', asker.name));
  return call(ctx, 'PayRequest', [String(id), asker.name], sendUgnot, text, {
    contactName: asker.name,
  });
}

export function planAddContact(ctx, { name, address, atName }) {
  const clean = cleanContactName(name);
  if (!isGnoAddress(address)) fail('BAD_ADDRESS');
  if (ctx.contacts.some((c) => c.name === clean)) fail('NAME_TAKEN');
  return call(
    ctx,
    'AddContact',
    [clean, address],
    0n,
    readBack(
      [
        `Add contact ${clean} on Earshot`,
        ...(atName ? [`@${atName}`] : []),
        spokenAddress(address),
        'contacts are public on chain, so a nickname is safer',
      ],
      0n,
    ),
  );
}

export function planRemoveContact(ctx, { name }) {
  const contact = findContact(ctx.contacts, name);
  return call(
    ctx,
    'RemoveContact',
    [contact.name],
    0n,
    readBack([`Remove contact ${contact.name} on Earshot`], 0n),
  );
}
