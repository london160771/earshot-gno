import { spokenAddress } from '../speak/address.js';
import { INPUT_KINDS } from './inputs.js';

export function menuText(appName, { items, unsupported }) {
  if (items.length === 0) return `${appName} has no actions Earshot can do.`;
  const lines = items.map((i) => `${i.number}, ${i.label}: ${i.summary}`);
  const more =
    unsupported > 0
      ? ` ${unsupported} more ${unsupported === 1 ? 'action needs' : 'actions need'} input Earshot cannot ask for.`
      : '';
  return `${appName} actions. ${lines.join(' ')}${more} Say number and the action.`;
}

export function spokenValue(param, value, names = {}) {
  if (param.kind === INPUT_KINDS.YES_NO) return value === 'true' ? 'yes' : 'no';
  if (param.kind === INPUT_KINDS.ADDRESS) return spokenAddress(value, names);
  return value;
}

export function actionParts(appName, item, values, names = {}) {
  return [
    `${item.label} on ${appName}`,
    ...item.params.map((p, i) => {
      const separator = p.kind === INPUT_KINDS.YES_NO ? ': ' : ' ';
      return `${p.label}${separator}${spokenValue(p, values[i], names)}`;
    }),
  ];
}
