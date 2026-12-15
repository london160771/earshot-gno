const QUOTED_STRING = /^\("((?:[^"\\]|\\.)*)" string\)/;

export function parseQevalString(output) {
  const match = QUOTED_STRING.exec(String(output ?? '').trim());
  if (!match) return null;
  return JSON.parse(`"${match[1]}"`);
}

function rows(text) {
  return String(text ?? '')
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t'));
}

export function parseContacts(text) {
  return rows(text).map(([name, address, savedAt, payableFrom]) => ({
    name,
    address,
    savedAt: Number(savedAt),
    payableFrom: Number(payableFrom),
  }));
}

export function parseRequests(text) {
  return rows(text).map(([id, from, ugnot, ...note]) => ({
    id: Number(id),
    from,
    ugnot: BigInt(ugnot),
    note: note.join('\t'),
  }));
}

export function namesByAddress(contacts) {
  return Object.fromEntries(contacts.map((c) => [c.address, c.name]));
}
