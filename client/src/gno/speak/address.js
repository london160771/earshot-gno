const GNO_ADDRESS = /^g1[02-9ac-hj-np-z]{38}$/;
export const GNO_ADDRESS_IN_TEXT = /\bg1[02-9ac-hj-np-z]{38}\b/g;
const ENDING_CHARS = 4;

export function isGnoAddress(text) {
  return GNO_ADDRESS.test(String(text ?? ''));
}

export function addressEnding(address) {
  return address.slice(-ENDING_CHARS);
}

export function spokenAddress(address, names = {}) {
  const name = names[address];
  if (name) return `@${name}`;
  return `address ending ${addressEnding(address).split('').join(' ')}`;
}
