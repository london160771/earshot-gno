export function sentence(words) {
  return words.join(' ');
}

export const ok = (intent, slots = {}) => ({ status: 'ok', intent, slots });
export const ask = (intent, missing, prompt) => ({ status: 'ask', intent, missing, prompt });
