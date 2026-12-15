const UTC_STAMP =
  /\b(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(?:UTC|Z)\b/g;

export function spokenTime(date, timeZone) {
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  });
}

export function localizeTimes(text, timeZone) {
  return text.replace(UTC_STAMP, (_, y, mo, d, h, mi) =>
    spokenTime(new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi)), timeZone),
  );
}
