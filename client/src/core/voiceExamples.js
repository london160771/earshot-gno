export const VOICE_EXAMPLE_GROUPS = Object.freeze([
  {
    title: 'Your wallet',
    examples: [
      { say: 'connect adena', intent: 'wallet.connect' },
      { say: 'disconnect', intent: 'wallet.disconnect' },
      { say: 'read my wallet', intent: 'wallet.read' },
      { say: 'balance', intent: 'wallet.read' },
    ],
  },
  {
    title: 'Apps',
    examples: [
      { say: 'apps', intent: 'apps.list' },
      { say: 'open quest board', intent: 'apps.open' },
      { say: 'read the page', intent: 'page.read' },
      { say: 'what can I do', intent: 'actions.list' },
      { say: 'open tavern bets', intent: 'apps.open' },
      { say: 'number 2', intent: 'control.choose' },
    ],
  },
  {
    title: 'Pay',
    examples: [
      { say: 'send 5 GNOT to mum', intent: 'pay.send' },
      { say: 'ask mum for 2 GNOT for lunch', intent: 'pay.ask' },
      { say: 'requests', intent: 'requests.read' },
      { say: 'pay request 4', intent: 'requests.pay' },
      { say: 'contacts', intent: 'contacts.read' },
      { say: 'add contact ada at @ada', intent: 'contacts.add' },
      { say: 'remove contact mum', intent: 'contacts.remove' },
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
