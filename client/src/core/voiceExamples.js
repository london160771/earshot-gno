export const VOICE_EXAMPLE_GROUPS = Object.freeze([
  {
    title: 'Your wallet',
    examples: [
      { say: 'connect adena', intent: 'wallet.connect' },
      { say: 'read my wallet', intent: 'wallet.read' },
      { say: 'balance', intent: 'wallet.read' },
    ],
  },
  {
    title: 'Control',
    examples: [
      { say: 'confirm', intent: 'control.confirm' },
      { say: 'cancel', intent: 'control.cancel' },
      { say: 'number 1', intent: 'control.choose' },
      { say: 'repeat', intent: 'control.repeat' },
      { say: 'slower', intent: 'control.slower' },
      { say: 'faster', intent: 'control.faster' },
      { say: 'stop', intent: 'control.stop' },
      { say: 'car mode', intent: 'car.toggle' },
      { say: 'help', intent: 'control.help' },
    ],
  },
]);
