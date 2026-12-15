import { GNO_ADDRESS_IN_TEXT, spokenAddress } from './address.js';
import { spokenGnot, parseGnot } from './gnot.js';
import { localizeTimes } from './time.js';

const NONE_LINE = /^[—–-]+\s*none\s*[—–-]+$/i;

function joinThousands(text) {
  const joined = text.replace(/(\d),(\d{3})\b/g, '$1$2');
  return joined === text ? text : joinThousands(joined);
}

function spokenAmounts(text) {
  return joinThousands(text)
    .replace(/\b(\d+)\s?ugnot\b/gi, (_, n) => spokenGnot(BigInt(n)))
    .replace(/\b(\d+(?:\.\d+)?)\s?GNOT\b/g, (match, n) => {
      const ugnot = parseGnot(n);
      return ugnot === null ? match : spokenGnot(ugnot);
    });
}

export function speakInline(text, { names = {}, timeZone } = {}) {
  const plain = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const named = plain.replace(GNO_ADDRESS_IN_TEXT, (address) => spokenAddress(address, names));
  return spokenAmounts(localizeTimes(named, timeZone));
}

function asSentence(text) {
  if (!text) return '';
  return /[.!?:]$/.test(text) ? text : `${text}.`;
}

function heading(line) {
  const match = /^(#{1,6})\s+(.*)$/.exec(line);
  if (!match) return null;
  const text = match[2].replace(/^#(\d+)\s*[—–-]?\s*/, 'Number $1, ');
  return { level: match[1].length, text };
}

function listItem(line) {
  const match = /^(?:[-*+]|\d+\.)\s+(.*)$/.exec(line);
  return match ? match[1] : null;
}

function isTableLine(line) {
  return line.startsWith('|');
}

function tableRows(lines) {
  return lines
    .filter((line) => !/^\|?[\s:|-]+\|?$/.test(line))
    .map((line) =>
      line
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim())
        .join(', '),
    );
}

function sectionCount(section) {
  return section.subheadings || section.items;
}

function summarize(title, sections) {
  const name = title || 'Untitled page';
  if (sections.length === 0) return `${name}.`;
  if (!sections.some((s) => s.subheadings > 0))
    return `${name}. ${sections.length} ${sections.length === 1 ? 'section' : 'sections'}.`;
  const counts = sections.map((s) => `${s.title}: ${sectionCount(s) || 'none'}`).join('. ');
  return `${name}. ${counts}.`;
}

export function cleanPage(markdown, options = {}) {
  const say = (text) => asSentence(speakInline(text, options));
  const lines = String(markdown ?? '').split('\n');
  const sentences = [];
  const sections = [];
  let title = '';
  let table = [];

  const flushTable = () => {
    if (table.length === 0) return;
    const rows = tableRows(table);
    sentences.push(`Table with ${rows.length} rows.`, ...rows.map(say));
    if (sections.length) sections[sections.length - 1].items += Math.max(rows.length - 1, 0);
    table = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (isTableLine(line)) {
      table.push(line);
      continue;
    }
    flushTable();
    if (!line || /^-{3,}$/.test(line)) continue;
    const head = heading(line);
    if (head) {
      const text = say(head.text);
      if (head.level === 1 && !title) title = text.replace(/\.$/, '');
      else if (head.level === 2)
        sections.push({ title: text.replace(/\.$/, ''), items: 0, subheadings: 0 });
      else if (sections.length) sections[sections.length - 1].subheadings += 1;
      sentences.push(text);
      continue;
    }
    if (NONE_LINE.test(line)) {
      sentences.push('None.');
      continue;
    }
    const item = listItem(line);
    if (item !== null && sections.length) sections[sections.length - 1].items += 1;
    sentences.push(say(item ?? line));
  }
  flushTable();

  return { title: title || 'Untitled page', summary: summarize(title, sections), sentences };
}
