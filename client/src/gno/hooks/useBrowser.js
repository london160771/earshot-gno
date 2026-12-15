import { useCallback, useRef, useState } from 'react';
import { normalizeCommand } from '../../core/parser/normalize.js';
import { parseNumberWords } from '../../core/parser/numbers.js';
import { APPS, appsText, findApp } from '../apps.js';
import { GnoError, gnoError } from '../errors.js';
import { buildMenu } from '../menu/buildMenu.js';
import { parseInput, promptFor } from '../menu/inputs.js';
import { menuText } from '../menu/menuText.js';
import { planAppCall } from '../menu/planCall.js';
import { rpc } from '../rpc.js';
import { cleanPage } from '../speak/cleanPage.js';
import { parseGnot } from '../speak/gnot.js';

const OPEN_FIRST = 'Open an app first. Say apps to hear the list.';
const COIN_PROMPT = 'How much GNOT should this send? Say an amount, or zero.';
const BAD_COINS = 'That is not an amount.';
const NO_SUCH_ACTION = 'There is no action with that number. Say what can I do.';
const OPENED_HINT = 'Say read the page, or what can I do.';
const READ_ONLY_HINT = 'Say read the page.';
const READ_ONLY_APP = 'Earshot only reads this app. Its actions are for the people who run Gno.';
const CANCELLED = 'Cancelled. Nothing was sent.';
const GNOT_WORDS = new Set(['gnot', 'gnots']);

function coinsFrom(text) {
  const words = normalizeCommand(text).filter((w) => !GNOT_WORDS.has(w));
  const number = words.length === 1 && words[0] === 'zero' ? '0' : parseNumberWords(words);
  return number === null ? null : parseGnot(number);
}

function nextPrompt(pending) {
  const param = pending.item.params[pending.values.length];
  return param ? promptFor(param) : COIN_PROMPT;
}

export function useBrowser({ announce, start }) {
  const [app, setApp] = useState(null);
  const [page, setPage] = useState(null);
  const [menu, setMenu] = useState(null);
  const [pending, setPending] = useState(null);
  const pendingRef = useRef(null);
  const menus = useRef(new Map());

  const setPendingBoth = useCallback((next) => {
    pendingRef.current = next;
    setPending(next);
  }, []);

  const list = useCallback(() => announce(appsText()), [announce]);

  const loadMenu = useCallback(async (target) => {
    if (!menus.current.has(target.path)) {
      const [doc, funcs] = await Promise.all([rpc.doc(target.path), rpc.funcs(target.path)]);
      menus.current.set(target.path, buildMenu({ doc, funcs }));
    }
    return menus.current.get(target.path);
  }, []);

  const open = useCallback(
    async (slots) => {
      const target = findApp(slots);
      if (!target) throw new GnoError(gnoError('app_not_allowed', slots.name ?? ''));
      setPendingBoth(null);
      setApp(target);
      setMenu(null);
      const cleaned = cleanPage(await rpc.render(target.path, ''));
      setPage(cleaned);
      announce(`${cleaned.summary} ${target.readOnly ? READ_ONLY_HINT : OPENED_HINT}`);
    },
    [announce, setPendingBoth],
  );

  const readPage = useCallback(() => {
    if (!page) return announce(OPEN_FIRST);
    return announce(page.sentences.join(' '));
  }, [page, announce]);

  const listActions = useCallback(async () => {
    if (!app) return announce(OPEN_FIRST);
    if (app.readOnly) return announce(READ_ONLY_APP);
    const built = await loadMenu(app);
    setMenu(built);
    return announce(menuText(app.name, built));
  }, [app, loadMenu, announce]);

  const finish = useCallback(
    (done) => {
      setPendingBoth(null);
      start(
        planAppCall({ app: done.app, item: done.item, values: done.values, sendUgnot: done.coins }),
      );
    },
    [start, setPendingBoth],
  );

  const advance = useCallback(
    (next) => {
      const needsParams = next.values.length < next.item.params.length;
      const needsCoins = next.item.asksCoins && next.coins === null;
      if (!needsParams && !needsCoins) return finish({ ...next, coins: next.coins ?? 0n });
      setPendingBoth(next);
      return announce(nextPrompt(next));
    },
    [finish, announce, setPendingBoth],
  );

  const choose = useCallback(
    (index) => {
      const item = menu?.items.find((i) => i.number === index);
      if (!menu) return false;
      if (!item) {
        announce(NO_SUCH_ACTION);
        return true;
      }
      advance({ app, item, values: [], coins: null });
      return true;
    },
    [menu, app, advance, announce],
  );

  const answer = useCallback(
    (text) => {
      const current = pendingRef.current;
      if (!current) return false;
      const param = current.item.params[current.values.length];
      if (param) {
        const parsed = parseInput(param.kind, text);
        if (!parsed.ok) return announce(`${parsed.reason} ${promptFor(param)}`);
        return advance({ ...current, values: [...current.values, parsed.value] });
      }
      const coins = coinsFrom(text);
      if (coins === null) return announce(`${BAD_COINS} ${COIN_PROMPT}`);
      return advance({ ...current, coins });
    },
    [advance, announce],
  );

  const repeatPrompt = useCallback(() => {
    if (pendingRef.current) announce(nextPrompt(pendingRef.current));
  }, [announce]);

  const cancel = useCallback(() => {
    if (!pendingRef.current) return false;
    setPendingBoth(null);
    announce(CANCELLED);
    return true;
  }, [announce, setPendingBoth]);

  return {
    apps: APPS,
    app,
    page,
    menu,
    pending,
    asking: pending ? nextPrompt(pending) : null,
    list,
    open,
    readPage,
    listActions,
    choose,
    answer,
    repeatPrompt,
    cancel,
  };
}
