import { inputKind } from './inputs.js';
import { actionLabel, actionSummary, paramLabel } from './words.js';

const REALM_PARAM_TYPE = 'realm';

function mentionsAttachedCoins(doc) {
  const text = String(doc ?? '');
  return /attach/i.test(text) && /\b(u?gnot|coins?)\b/i.test(text);
}

function isAction(func, callable) {
  return (
    func.crossing === true &&
    !func.type &&
    /^[A-Z]/.test(func.name) &&
    (callable === null || callable.has(func.name))
  );
}

function toItem(func) {
  const params = (func.params ?? [])
    .filter((p) => p.type !== REALM_PARAM_TYPE)
    .map((p) => ({
      name: p.name,
      type: p.type,
      kind: inputKind(p.type),
      label: paramLabel(p.name, func.name),
    }));
  return {
    func: func.name,
    label: actionLabel(func.name),
    summary: actionSummary(func.name, func.doc),
    params,
    asksCoins: mentionsAttachedCoins(func.doc),
    supported: params.every((p) => p.kind !== null),
  };
}

export function buildMenu({ doc, funcs = null }) {
  const callable = Array.isArray(funcs) ? new Set(funcs.map((f) => f.FuncName)) : null;
  const all = (doc?.funcs ?? [])
    .filter((f) => isAction(f, callable))
    .sort((a, b) => Number(a.line) - Number(b.line))
    .map(toItem);
  const items = all.filter((i) => i.supported).map((item, i) => ({ ...item, number: i + 1 }));
  return { items, unsupported: all.length - items.length };
}
