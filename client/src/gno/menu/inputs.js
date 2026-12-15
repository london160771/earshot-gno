import { normalizeCommand } from '../../core/parser/normalize.js';
import { parseNumberWords } from '../../core/parser/numbers.js';
import { isGnoAddress } from '../speak/address.js';

export const INPUT_KINDS = Object.freeze({
  NUMBER: 'number',
  YES_NO: 'yesno',
  TEXT: 'text',
  ADDRESS: 'address',
});

const NUMBER_TYPES = new Set([
  'int',
  'int8',
  'int16',
  'int32',
  'int64',
  'uint',
  'uint8',
  'uint16',
  'uint32',
  'uint64',
]);
const YES = new Set(['yes', 'true', 'yeah']);
const NO = new Set(['no', 'false', 'nope']);
const MAX_TEXT_LENGTH = 200;

export function inputKind(type) {
  if (NUMBER_TYPES.has(type)) return INPUT_KINDS.NUMBER;
  if (type === 'bool') return INPUT_KINDS.YES_NO;
  if (type === 'string') return INPUT_KINDS.TEXT;
  if (type === 'address' || type === 'std.Address') return INPUT_KINDS.ADDRESS;
  return null;
}

const PROMPTS = Object.freeze({
  [INPUT_KINDS.NUMBER]: (label) => `Say the ${label}, as a whole number.`,
  [INPUT_KINDS.YES_NO]: (label) => `${label.charAt(0).toUpperCase()}${label.slice(1)}: yes or no?`,
  [INPUT_KINDS.TEXT]: (label) => `Say or type the ${label}.`,
  [INPUT_KINDS.ADDRESS]: (label) => `Type or paste the ${label}, a g1 address.`,
});

export function promptFor(param) {
  return PROMPTS[param.kind](param.label);
}

function refuse(reason) {
  return { ok: false, reason };
}

function parseNumber(text) {
  const value = parseNumberWords(normalizeCommand(text));
  if (value === null || !/^\d+$/.test(value)) return refuse('That is not a whole number.');
  return { ok: true, value: String(BigInt(value)) };
}

function parseYesNo(text) {
  const word = normalizeCommand(text).join(' ');
  if (YES.has(word)) return { ok: true, value: 'true' };
  if (NO.has(word)) return { ok: true, value: 'false' };
  return refuse('Please say yes or no.');
}

function parseText(text) {
  const value = String(text ?? '').trim();
  if (!value) return refuse('That was empty.');
  if (value.length > MAX_TEXT_LENGTH) return refuse('That is too long.');
  return { ok: true, value };
}

function parseAddress(text) {
  const value = String(text ?? '').trim();
  return isGnoAddress(value) ? { ok: true, value } : refuse('That is not a g1 address.');
}

const PARSERS = Object.freeze({
  [INPUT_KINDS.NUMBER]: parseNumber,
  [INPUT_KINDS.YES_NO]: parseYesNo,
  [INPUT_KINDS.TEXT]: parseText,
  [INPUT_KINDS.ADDRESS]: parseAddress,
});

export function parseInput(kind, text) {
  return PARSERS[kind](text);
}
