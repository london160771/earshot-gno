export function spokenError(envelope) {
  return envelope.nextAction ? `${envelope.message} ${envelope.nextAction}` : envelope.message;
}
