import { apps } from './appIntents.js';
import { car, choose, control, wallet } from './intents.js';
import { normalizeCommand } from './normalize.js';
import { askFor, contacts, requests, send } from './payIntents.js';

export const CONFIDENCE_THRESHOLD = 0.75;
const MONEY_INTENTS = new Set(['pay.send', 'pay.ask', 'requests.pay']);
const MATCHERS = [control, choose, car, wallet, apps, requests, contacts, askFor, send];

export function parseCommand(text, { confidence = 1 } = {}) {
  const words = normalizeCommand(text);
  if (words.length === 0) return { status: 'not_understood' };
  for (const match of MATCHERS) {
    const result = match(words);
    if (!result) continue;
    if (MONEY_INTENTS.has(result.intent) && confidence < CONFIDENCE_THRESHOLD) {
      return { status: 'low_confidence', intent: result.intent, heard: String(text).trim() };
    }
    return result;
  }
  return { status: 'not_understood' };
}

export function lowConfidencePrompt(text) {
  return `I heard ${String(text).trim()}. I'm not sure. Please say the amount again.`;
}
