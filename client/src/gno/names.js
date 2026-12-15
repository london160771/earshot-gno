import { GnoError, gnoError } from './errors.js';
import { rpc } from './rpc.js';

export const USERS_REALM_PATH = 'gno.land/r/sys/users';
const NAME_PATTERN = /^[a-z][a-z0-9_]{2,63}$/;
const USER_DATA =
  /^\(&\(struct\{\("(g1[02-9ac-hj-np-z]{38})" \.uverse\.address\),\("([^"]*)" string\),\((true|false) bool\)\}/;

export function cleanAtName(text) {
  const name = String(text ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
  return NAME_PATTERN.test(name) ? name : null;
}

export function parseUserData(output) {
  const match = USER_DATA.exec(String(output ?? '').trim());
  if (!match || match[3] === 'true') return null;
  return { address: match[1], name: match[2] };
}

export async function resolveName(text, client = rpc) {
  const name = cleanAtName(text);
  if (!name) throw new GnoError(gnoError('unknown_name', String(text)));
  const user = parseUserData(await client.evaluate(USERS_REALM_PATH, `ResolveName("${name}")`));
  if (!user) throw new GnoError(gnoError('unknown_name', name));
  return user.address;
}
