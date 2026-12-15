import { GnoError, gnoError } from '../errors.js';
import { readBack } from '../pay/plans.js';
import { actionParts } from './menuText.js';

export function planAppCall({ app, item, values, sendUgnot = 0n, names = {} }) {
  if (!app?.path || values.length !== item.params.length)
    throw new GnoError(gnoError('command_not_understood'));
  return {
    pkgPath: app.path,
    func: item.func,
    args: values,
    sendUgnot,
    readBack: readBack(actionParts(app.name, item, values, names), sendUgnot),
  };
}
