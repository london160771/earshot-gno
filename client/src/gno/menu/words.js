export function splitName(name) {
  return String(name)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .split(/[\s_]+/)
    .filter(Boolean);
}

export function actionLabel(funcName) {
  const text = splitName(funcName).join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function paramLabel(paramName, funcName) {
  const words = splitName(paramName);
  if (words.length === 1 && words[0] === 'id') {
    const noun = splitName(funcName).at(-1);
    return noun ? `${noun} id` : 'id';
  }
  return words.join(' ');
}

export function actionSummary(funcName, doc) {
  const text = String(doc ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 'no description.';
  const body = text.startsWith(`${funcName} `) ? text.slice(funcName.length + 1) : text;
  const first = /^.*?[.!?](?=\s|$)/.exec(body)?.[0] ?? body;
  return first.replace(/\b[a-z]+(?:[A-Z][a-z]*)+\b/g, (word) => splitName(word).join(' '));
}
