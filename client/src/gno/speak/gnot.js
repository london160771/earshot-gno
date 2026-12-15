export const UGNOT_PER_GNOT = 1_000_000n;
const DECIMALS = 6;

function parts(ugnot) {
  const whole = ugnot / UGNOT_PER_GNOT;
  const fraction = (ugnot % UGNOT_PER_GNOT).toString().padStart(DECIMALS, '0').replace(/0+$/, '');
  return { whole: whole.toString(), fraction };
}

export function spokenGnot(ugnot) {
  if (ugnot === 0n) return 'zero GNOT';
  const { whole, fraction } = parts(ugnot);
  return fraction ? `${whole} point ${fraction.split('').join(' ')} GNOT` : `${whole} GNOT`;
}

export function displayGnot(ugnot) {
  const { whole, fraction } = parts(ugnot);
  return fraction ? `${whole}.${fraction} GNOT` : `${whole} GNOT`;
}

export function parseGnot(text) {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(String(text ?? '').trim());
  if (!match) return null;
  const [, whole, fraction = ''] = match;
  if (fraction.length > DECIMALS) return null;
  return BigInt(whole) * UGNOT_PER_GNOT + BigInt(fraction.padEnd(DECIMALS, '0'));
}
