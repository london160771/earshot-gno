import realmSource from '../../../gno/r/earshot/earshot.gno?raw';

export const REALM_NAME = 'earshot';

export function realmPathFor(address) {
  return `gno.land/r/${address}/${REALM_NAME}`;
}

export function realmFiles(path) {
  return [
    { name: 'gnomod.toml', body: `module = "${path}"\ngno = "0.9"\n` },
    { name: 'earshot.gno', body: realmSource },
  ];
}
