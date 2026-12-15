const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function plural(n, unit) {
  return `${n} ${unit}${n === 1 ? '' : 's'}`;
}

export function agoWords(blocks, secondsPerBlock) {
  const seconds = Math.max(0, blocks) * secondsPerBlock;
  if (seconds < MINUTE) return 'just now';
  if (seconds < HOUR) return `about ${plural(Math.round(seconds / MINUTE), 'minute')} ago`;
  if (seconds < DAY) return `about ${plural(Math.round(seconds / HOUR), 'hour')} ago`;
  return `about ${plural(Math.round(seconds / DAY), 'day')} ago`;
}
