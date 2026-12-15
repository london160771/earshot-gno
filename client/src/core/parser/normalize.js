const GNO_ADDRESS = /^g1[02-9ac-hj-np-z]{38}$/i;
const AT_NAME = /^@[a-z0-9_.-]+$/i;

function cleanWord(word) {
  if (GNO_ADDRESS.test(word)) return [word.toLowerCase()];
  if (AT_NAME.test(word.replace(/[.,!?]+$/, '')))
    return [word.replace(/[.,!?]+$/, '').toLowerCase()];
  return word
    .toLowerCase()
    .replace(/(\d),(\d{3})/g, '$1$2')
    .replace(/['’]s$/, '')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\.(?!\d)/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function normalizeCommand(text) {
  return String(text ?? '')
    .trim()
    .split(/\s+/)
    .flatMap(cleanWord);
}
