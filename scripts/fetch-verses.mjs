#!/usr/bin/env node
// Dev-time, networked fetch of the verse text behind the card references (Phase 7, BIB-04).
//
//   node scripts/fetch-verses.mjs [bsb] [kjv] [net]   fetch the named translations (default: all three, then the cross-check)
//   node scripts/fetch-verses.mjs --crosscheck         only the cross-check stage; the three stores are not touched
//
// Writes src/content/verses/{bsb,kjv,net}.js and, when bsb and kjv were both fetched, src/content/verses/books.js.
// The cross-check stage fetches an independent second source per translation (BSB: bible.helloao.org JSON; KJV:
// bible-api.com JSON; NET: the eBible 2016 USFM zip) and writes scripts/verses/crosscheck.json, which holds only the
// SHA-256 of each second-source verse skeleton (lowercase letters and digits), never a second copy of any text.
// It also adds the NET book byte totals to src/content/verses/books.js.
// CI never runs this. npm test reads only the committed files. Downloads are untrusted data: they are read as
// text in memory, never written to disk, never imported or evaluated; the only thing that reaches src/ is the
// parsed verse strings, written through JSON.stringify. No key is used and no Authorization header is sent.
// A host outside ALLOWED_HOSTS throws. The ref list is the distinct loc of the cards' scripture citations.
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { promises as dnsPromises } from 'node:dns';
import https from 'node:https';
import { CITES } from '../src/content/questions.js';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT_DIR = path.join(ROOT, 'src', 'content', 'verses');
const ALLOWED_HOSTS = new Set(['bereanbible.com', 'labs.bible.org', 'ebible.org', 'bible.helloao.org', 'bible-api.com']);
const USER_AGENT = 'pilgrims-predestined-path verse fetch (github.com/avocadopanic/pilgrims-predestined-path)';
const MAX_INFLATED = 30 * 1024 * 1024;
const TODAY = new Date().toISOString().slice(0, 10);

const BSB_URL = 'https://bereanbible.com/bsb.txt';
const KJV_URL = 'https://ebible.org/Scriptures/eng-kjv_usfm.zip';
const NET_API = 'https://labs.bible.org/api/';
const NET_ZIP_URL = 'https://ebible.org/Scriptures/engnet_usfm.zip';
const BSB_API = 'https://bible.helloao.org/api/BSB/';
const KJV_API = 'https://bible-api.com/';
const CROSSCHECK_PATH = path.join(ROOT, 'scripts', 'verses', 'crosscheck.json');

// Card book name to USFM code. The card list uses "Psalm" (singular), as bsb.txt does.
const BOOKS = {
  '1 Corinthians': '1CO', '1 John': '1JN', '1 Peter': '1PE', '1 Samuel': '1SA', '1 Timothy': '1TI',
  '2 Peter': '2PE', '2 Samuel': '2SA', '2 Timothy': '2TI', Acts: 'ACT', Deuteronomy: 'DEU',
  Ephesians: 'EPH', Exodus: 'EXO', Ezekiel: 'EZK', Galatians: 'GAL', Genesis: 'GEN',
  Hebrews: 'HEB', Isaiah: 'ISA', James: 'JAS', John: 'JHN', Luke: 'LUK',
  Matthew: 'MAT', Numbers: 'NUM', Philippians: 'PHP', Proverbs: 'PRO', Psalm: 'PSA',
  Revelation: 'REV', Romans: 'ROM', Titus: 'TIT',
};
const BOOK_BY_USFM = Object.fromEntries(Object.entries(BOOKS).map(([name, code]) => [code, name]));

/* ═══════════════════ the reference list ═══════════════════ */

function cardRefs() {
  const locs = [...new Set(Object.values(CITES).filter((c) => c.src === 'bsb').map((c) => c.loc))].sort();
  if (locs.length !== 99) throw new Error(`expected 99 distinct scripture references, found ${locs.length}`);
  for (const loc of locs) {
    const m = /^(.+) (\d+):(\d+)$/.exec(loc);
    if (!m || !BOOKS[m[1]]) throw new Error(`reference "${loc}" is not a single verse of a known book`);
  }
  return locs;
}

/* ═══════════════════ network ═══════════════════ */

function assertAllowed(url) {
  const host = new URL(url).hostname;
  if (!ALLOWED_HOSTS.has(host)) throw new Error(`host not allowed: ${host}`);
}

// Some resolvers fail for bereanbible.com; one retry through 1.1.1.1 with the same host check.
function getViaResolver(url) {
  const resolver = new dnsPromises.Resolver();
  resolver.setServers(['1.1.1.1']);
  const lookup = (hostname, options, cb) => {
    resolver
      .resolve4(hostname)
      .then((addrs) => (options && options.all ? cb(null, addrs.map((address) => ({ address, family: 4 }))) : cb(null, addrs[0], 4)))
      .catch((err) => cb(err));
  };
  return new Promise((resolve, reject) => {
    const req = https.get(url, { lookup, headers: { 'User-Agent': USER_AGENT } }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode} from ${url}`));
        return;
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('error', reject);
  });
}

async function download(url) {
  assertAllowed(url);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    assertAllowed(res.url);
    if (res.status !== 200) throw new Error(`HTTP ${res.status} from ${url}`);
    return Buffer.from(await res.arrayBuffer());
  } catch (err) {
    if (/^HTTP \d+/.test(err.message)) throw err;
    return getViaResolver(url);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ═══════════════════ in-memory zip reader ═══════════════════ */

// Reads the central directory, returns only .usfm entries as UTF-8 text. Nothing is written to disk.
// Refuses a total inflated size over MAX_INFLATED, zip64 archives, and any method but stored or deflate.
function readZipUsfm(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('zip: end of central directory not found');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map();
  let total = 0;
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('zip: bad central directory entry');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (csize === 0xffffffff || usize === 0xffffffff || local === 0xffffffff) throw new Error('zip: zip64 is not supported');
    if (!/\.usfm$/i.test(name) || /(^|\/)\.\.(\/|$)/.test(name)) continue;
    total += usize;
    if (total > MAX_INFLATED) throw new Error('zip: inflated size over 30 MB, refused');
    if (buf.readUInt32LE(local) !== 0x04034b50) throw new Error(`zip: bad local header for ${name}`);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + csize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = inflateRawSync(raw, { maxOutputLength: MAX_INFLATED });
    else throw new Error(`zip: unsupported method ${method} for ${name}`);
    files.set(name, data.toString('utf8'));
  }
  return files;
}

/* ═══════════════════ USFM parser ═══════════════════ */

// One book of USFM to a Map of "C:V" to plain verse text. Strong's markup, supplied-word and divine-name
// wrappers, footnotes, cross references, headings and pilcrows are removed; the words are kept, and the space
// after a closing marker is kept so words never run together.
function parseUsfmBook(text) {
  const idMatch = /^\\id\s+([A-Z0-9]{3})/m.exec(text);
  if (!idMatch) throw new Error('usfm: no \\id line');
  let t = text.replace(/\r/g, '');
  t = t.replace(/\\f\s[\s\S]*?\\f\*/g, ' ').replace(/\\x\s[\s\S]*?\\x\*/g, ' ');
  t = t.replace(/^\\(?:id|ide|h|toc\d|mt\d?|mte\d?|ms\d?|mr|s\d?|sr|r|d|sp|cl|cd|cp|rem)\b.*$/gm, '');
  t = t.replace(/\\\+?w\s+([^|\\]*)(?:\|[^\\]*)?\\\+?w\*/g, '$1');
  const out = new Map();
  const re = /\\(c|v)\s+(\d+)(?:-\d+)?/g;
  let chapter = 0;
  let cur = null;
  let last = 0;
  const flush = (end) => {
    if (cur === null) return;
    const body = t
      .slice(last, end)
      .replace(/\\\+?[a-z]+\d*\*?/g, '')
      .replace(/¶/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    out.set(cur, body);
  };
  let m;
  while ((m = re.exec(t))) {
    flush(m.index);
    if (m[1] === 'c') {
      chapter = Number(m[2]);
      cur = null;
    } else {
      cur = `${chapter}:${m[2]}`;
    }
    last = m.index + m[0].length;
  }
  flush(t.length);
  return { code: idMatch[1], verses: out };
}

/* ═══════════════════ the three sources ═══════════════════ */

async function fetchBsb(refs) {
  const buf = await download(BSB_URL);
  const sha = createHash('sha256').update(buf).digest('hex');
  const registry = JSON.parse(readFileSync(path.join(ROOT, 'sources', 'registry.json'), 'utf8'));
  const pinned = (registry.sources ? registry.sources.bsb : registry.bsb).rawSha256;
  if (sha !== pinned) {
    throw new Error(`BSB SHA-256 ${sha} differs from the registry ${pinned}: the published file changed since Phase 4; stop and report`);
  }
  console.log(`bsb: ${buf.length} bytes, SHA-256 matches the registry (${sha.slice(0, 12)}...)`);
  const lines = buf.toString('utf8').replace(/^﻿/, '').split(/\r?\n/);
  const head = lines.findIndex((l) => /^Verse\s+Berean Standard Bible/.test(l.trim()));
  if (head < 0) throw new Error('bsb: header line not found');
  const all = new Map();
  const bytes = {};
  for (const line of lines.slice(head + 1)) {
    if (!line.trim()) continue;
    const tab = line.indexOf('\t');
    const key = tab < 0 ? '' : line.slice(0, tab).trim();
    const m = /^(.+) (\d+:\d+)$/.exec(key);
    if (!m) throw new Error(`bsb: unexpected line "${line.slice(0, 60)}"`);
    const verse = line.slice(tab + 1).trim();
    all.set(key, verse);
    if (BOOKS[m[1]]) bytes[m[1]] = (bytes[m[1]] || 0) + Buffer.byteLength(verse, 'utf8');
  }
  const verses = {};
  for (const ref of refs) {
    if (!all.has(ref)) throw new Error(`bsb: ${ref} not found`);
    verses[ref] = all.get(ref);
  }
  return { verses, bytes, sha };
}

async function fetchKjv(refs) {
  const files = readZipUsfm(await download(KJV_URL));
  const books = {};
  for (const text of files.values()) {
    const { code, verses } = parseUsfmBook(text);
    if (BOOK_BY_USFM[code]) books[BOOK_BY_USFM[code]] = verses;
  }
  const missing = Object.keys(BOOKS).filter((b) => !books[b]);
  if (missing.length) throw new Error(`kjv: books not found in the archive: ${missing.join(', ')}`);
  const verses = {};
  for (const ref of refs) {
    const m = /^(.+) (\d+:\d+)$/.exec(ref);
    const v = books[m[1]].get(m[2]);
    if (v === undefined) throw new Error(`kjv: ${ref} not found`);
    verses[ref] = v;
  }
  const counts = {};
  const bytes = {};
  for (const [book, map] of Object.entries(books)) {
    counts[book] = map.size;
    let n = 0;
    for (const v of map.values()) n += Buffer.byteLength(v, 'utf8');
    bytes[book] = n;
  }
  return { verses, counts, bytes };
}

// labs.bible.org API, anonymous, plain text, one call per reference with 1 s between calls. Any answer that
// is not a 200 with a JSON verse array stops the run: there is no retry, no header change and no other route.
async function fetchNet(refs) {
  const verses = {};
  for (let i = 0; i < refs.length; i++) {
    const ref = refs[i];
    const url = `${NET_API}?passage=${encodeURIComponent(ref)}&type=json&formatting=plain`;
    assertAllowed(url);
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    const body = await res.text();
    let data = null;
    try { data = JSON.parse(body); } catch { /* handled below */ }
    if (res.status !== 200 || !Array.isArray(data)) {
      throw new Error(`NET_API_BLOCKED: ${ref} answered HTTP ${res.status}, not verse JSON (first 120 chars: ${body.slice(0, 120).replace(/\s+/g, ' ')})`);
    }
    if (data.length !== 1 || typeof data[0].text !== 'string') throw new Error(`net: ${ref} returned ${data.length} entries`);
    const e = data[0];
    const book = e.bookname === 'Psalms' ? 'Psalm' : e.bookname;
    if (`${book} ${e.chapter}:${e.verse}` !== ref) throw new Error(`net: asked for ${ref}, got ${e.bookname} ${e.chapter}:${e.verse}`);
    verses[ref] = e.text.trim();
    if (i + 1 < refs.length) await sleep(1000);
  }
  return { verses };
}

/* ═══════════════════ writing the stores ═══════════════════ */

function storeSource({ comment, meta, verses }) {
  const lines = ['/*', ...comment.map((c) => ' * ' + c), ' */', ''];
  lines.push('export const meta = ' + JSON.stringify(meta, null, 2) + ';', '');
  lines.push('export const verses = {');
  for (const key of Object.keys(verses).sort()) lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(verses[key])},`);
  lines.push('};', '');
  return lines.join('\n');
}

const STORES = {
  bsb: {
    meta: {
      id: 'bsb',
      source: 'Berean Standard Bible, bereanbible.com plain text',
      url: BSB_URL,
      method: 'Downloaded bsb.txt once, SHA-256 checked against sources/registry.json, whole verses parsed from the tab-separated lines with no change to the text.',
      edition: 'Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023',
    },
    comment: [
      'Generated by scripts/fetch-verses.mjs. Do not edit by hand; run the script again.',
      'Source: Berean Standard Bible, https://bereanbible.com/bsb.txt (terms: https://berean.bible/terms.htm).',
      'Licence: public domain, "All uses are freely permitted." The project MIT licence does not cover verse text.',
      'Text is stored exactly as the source prints it, curly marks included.',
    ],
  },
  kjv: {
    meta: {
      id: 'kjv',
      source: 'eBible.org King James Version USFM archive',
      url: KJV_URL,
      method: 'Downloaded the USFM zip once, read it in memory, Strong\'s markup, footnotes, headings and pilcrows removed, words kept.',
      edition: '1769 text (eBible eng-kjv)',
    },
    comment: [
      'Generated by scripts/fetch-verses.mjs. Do not edit by hand; run the script again.',
      'Source: eBible.org eng-kjv USFM, https://ebible.org/Scriptures/eng-kjv_usfm.zip (terms: https://ebible.org/kjv/copr.htm).',
      'Licence: public domain outside the United Kingdom, where the Crown letters patent apply to printing. "You may copy the King James Version of the Holy Bible freely."',
      'The project MIT licence does not cover verse text.',
    ],
  },
  net: {
    meta: {
      id: 'net',
      source: 'NET Bible, labs.bible.org API',
      url: NET_API + '?passage=<reference>&type=json&formatting=plain',
      method: 'labs.bible.org API, anonymous, one request per reference, Scripture text without notes, trimmed and otherwise unchanged.',
      edition: 'NET Bible, copyright 1996, 2019 Biblical Studies Press, L.L.C.',
    },
    comment: [
      'Generated by scripts/fetch-verses.mjs. Do not edit by hand; run the script again.',
      'Source: labs.bible.org API, https://labs.bible.org/api/ . Scripture text without the NET Bible notes.',
      'Terms: https://netbible.com/copyright/ ("may be quoted in any form (written, visual, electronic, projection, or audio) without written permission",',
      'contingent on "(NET)" and the copyright acknowledgment). The labs.bible.org terms page could not be read by automation (Cloudflare).',
      'NET Bible(R) copyright 1996, 2019 by Biblical Studies Press, L.L.C. http://netbible.com All rights reserved. The project MIT licence does not cover verse text.',
    ],
  },
};

function writeStore(id, verses) {
  mkdirSync(OUT_DIR, { recursive: true });
  const st = STORES[id];
  const meta = { id: st.meta.id, source: st.meta.source, url: st.meta.url, retrievedAt: TODAY, method: st.meta.method, edition: st.meta.edition };
  writeFileSync(path.join(OUT_DIR, `${id}.js`), storeSource({ comment: st.comment, meta, verses }));
  console.log(`wrote src/content/verses/${id}.js (${Object.keys(verses).length} verses)`);
}

function writeBooks(counts, bytesBy) {
  const names = Object.keys(BOOKS).sort();
  const obj = (f) => '{\n' + names.map((n) => `  ${JSON.stringify(n)}: ${f(n)},`).join('\n') + '\n}';
  const ids = ['bsb', 'kjv', 'net'].filter((id) => bytesBy[id]);
  const src = [
    '// Generated by scripts/fetch-verses.mjs. Data only; it imports nothing.',
    '// BOOKS: card book name to USFM code. BOOK_VERSES: verses in the whole book (KJV versification).',
    '// BOOK_BYTES: UTF-8 bytes of the whole book text per translation. BSB and KJV come from the stores run; NET comes',
    '// from the cross-check stage and is measured on the eBible 2016 edition (the cap is a policy margin, so the edition',
    '// does not change the result).',
    '',
    'export const BOOKS = ' + obj((n) => `{ usfm: ${JSON.stringify(BOOKS[n])} }`) + ';',
    '',
    'export const BOOK_VERSES = ' + obj((n) => String(counts[n])) + ';',
    '',
    'export const BOOK_BYTES = {',
    ...ids.map((id) => `  ${id}: ` + obj((n) => String(bytesBy[id][n])).replace(/\n/g, '\n  ') + ','),
    '};',
    '',
  ].join('\n');
  writeFileSync(path.join(OUT_DIR, 'books.js'), src);
  console.log('wrote src/content/verses/books.js');
}

/* ═══════════════════ the cross-check stage ═══════════════════ */

// The lowercase letters-and-digits skeleton of a verse. Both sides of a comparison are reduced this way, so
// punctuation, spacing, pilcrows and italic marks never cause a false alarm (research: 99 of 99 on BSB and KJV).
const skeleton = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const skeletonHash = (text) => createHash('sha256').update(skeleton(text)).digest('hex');

// bible.helloao.org chapter JSON: a verse's content is strings, and objects that carry text or only markers.
function helloaoVerseText(content) {
  const out = [];
  for (const part of content) {
    if (typeof part === 'string') out.push(part);
    else if (part && typeof part.text === 'string') out.push(part.text);
  }
  return out.join(' ');
}

async function secondBsb(refs) {
  const chapters = new Map();
  const hashes = {};
  for (const ref of refs) {
    const m = /^(.+) (\d+):(\d+)$/.exec(ref);
    const key = `${m[1]} ${m[2]}`;
    if (!chapters.has(key)) {
      const url = `${BSB_API}${BOOKS[m[1]]}/${m[2]}.json`;
      assertAllowed(url);
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (res.status !== 200) throw new Error(`crosscheck bsb: ${key} answered HTTP ${res.status}`);
      const data = await res.json();
      const map = new Map();
      for (const item of data.chapter.content) {
        if (item.type === 'verse') map.set(String(item.number), helloaoVerseText(item.content));
      }
      chapters.set(key, map);
      await sleep(300);
    }
    const text = chapters.get(key).get(m[3]);
    if (text === undefined || text.trim() === '') throw new Error(`crosscheck bsb: ${ref} not found in the second source`);
    hashes[ref] = skeletonHash(text);
  }
  return { source: 'Free Use Bible API (bible.helloao.org), Berean Standard Bible chapter JSON', url: `${BSB_API}<book>/<chapter>.json`, hashes };
}

async function secondKjv(refs) {
  const hashes = {};
  for (let i = 0; i < refs.length; i++) {
    const ref = refs[i];
    const url = `${KJV_API}${encodeURIComponent(ref)}?translation=kjv`;
    assertAllowed(url);
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status !== 200) throw new Error(`crosscheck kjv: ${ref} answered HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.verses) || data.verses.length !== 1) throw new Error(`crosscheck kjv: ${ref} returned ${data.verses && data.verses.length} verses`);
    const v = data.verses[0];
    const book = v.book_name === 'Psalms' ? 'Psalm' : v.book_name;
    if (`${book} ${v.chapter}:${v.verse}` !== ref) throw new Error(`crosscheck kjv: asked for ${ref}, got ${v.book_name} ${v.chapter}:${v.verse}`);
    hashes[ref] = skeletonHash(v.text);
    if (i + 1 < refs.length) await sleep(2200);
  }
  return { source: 'bible-api.com, King James Version JSON', url: `${KJV_API}<reference>?translation=kjv`, hashes };
}

// The eBible NET archive is also the source of the NET book byte totals. It is the 2016 edition (research A9:
// eBible and labs.bible.org both come from Biblical Studies Press, so this is a second file, not a second publisher).
async function secondNet(refs) {
  const files = readZipUsfm(await download(NET_ZIP_URL));
  const books = {};
  for (const text of files.values()) {
    const { code, verses } = parseUsfmBook(text);
    if (BOOK_BY_USFM[code]) books[BOOK_BY_USFM[code]] = verses;
  }
  const missing = Object.keys(BOOKS).filter((b) => !books[b]);
  if (missing.length) throw new Error(`crosscheck net: books not found in the archive: ${missing.join(', ')}`);
  const hashes = {};
  for (const ref of refs) {
    const m = /^(.+) (\d+:\d+)$/.exec(ref);
    const v = books[m[1]].get(m[2]);
    if (v === undefined || v.trim() === '') throw new Error(`crosscheck net: ${ref} not found in the second source`);
    hashes[ref] = skeletonHash(v);
  }
  const bytes = {};
  for (const [book, map] of Object.entries(books)) {
    let n = 0;
    for (const v of map.values()) n += Buffer.byteLength(v, 'utf8');
    bytes[book] = n;
  }
  return {
    source: 'eBible.org NET USFM archive (copyright 1996-2016, Biblical Studies Press)',
    url: NET_ZIP_URL,
    hashes,
    bytes,
  };
}

async function loadModule(rel) {
  return import(pathToFileURL(path.join(ROOT, rel)).href);
}

async function runCrosscheck(refs) {
  const stores = {};
  for (const id of ['bsb', 'kjv', 'net']) stores[id] = (await loadModule(`src/content/verses/${id}.js`)).verses;
  const seconds = { bsb: await secondBsb(refs), kjv: await secondKjv(refs), net: await secondNet(refs) };
  const out = {};
  for (const id of ['bsb', 'kjv', 'net']) {
    const sec = seconds[id];
    const editionDrift = refs.filter((r) => skeletonHash(stores[id][r]) !== sec.hashes[r]);
    out[id] = { source: sec.source, url: sec.url, checkedOn: TODAY, hashes: sec.hashes, editionDrift };
    console.log(`crosscheck ${id}: ${refs.length - editionDrift.length} of ${refs.length} match${editionDrift.length ? `; drift: ${editionDrift.join(', ')}` : ''}`);
  }
  mkdirSync(path.dirname(CROSSCHECK_PATH), { recursive: true });
  writeFileSync(CROSSCHECK_PATH, JSON.stringify(out, null, 2) + '\n');
  console.log('wrote scripts/verses/crosscheck.json');
  // NET book byte totals go beside the BSB and KJV ones; the existing tables are read back, never re-fetched.
  const books = await loadModule('src/content/verses/books.js');
  writeBooks(books.BOOK_VERSES, { bsb: books.BOOK_BYTES.bsb, kjv: books.BOOK_BYTES.kjv, net: seconds.net.bytes });
}

/* ═══════════════════ main ═══════════════════ */

async function main() {
  const args = process.argv.slice(2);
  const crosscheckOnly = args.includes('--crosscheck');
  const want = args.filter((a) => !a.startsWith('--'));
  if (crosscheckOnly && want.length) throw new Error('--crosscheck runs alone; do not name translations with it');
  const ids = want.length ? want : ['bsb', 'kjv', 'net'];
  for (const id of ids) if (!STORES[id]) throw new Error(`unknown translation "${id}"`);
  const refs = cardRefs();
  console.log(`${refs.length} references from the cards`);
  if (!crosscheckOnly) {
    let bsb = null;
    let kjv = null;
    if (ids.includes('bsb')) { bsb = await fetchBsb(refs); writeStore('bsb', bsb.verses); }
    if (ids.includes('kjv')) { kjv = await fetchKjv(refs); writeStore('kjv', kjv.verses); }
    if (bsb && kjv) writeBooks(kjv.counts, { bsb: bsb.bytes, kjv: kjv.bytes });
    if (ids.includes('net')) { const net = await fetchNet(refs); writeStore('net', net.verses); }
  }
  // After the stores, or alone with --crosscheck. A partial store run (one or two translations named) skips it.
  if (crosscheckOnly || ids.length === 3) await runCrosscheck(refs);
}

main().catch((err) => {
  console.error(String(err.message || err));
  process.exit(1);
});
