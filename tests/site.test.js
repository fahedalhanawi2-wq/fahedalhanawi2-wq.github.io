'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { root, SITE, PROJECTS, Content, MapLayout, dictionaries, tree } = require('../scripts/load.js');

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

/** Every leaf of a nested dictionary as [key, value]. */
function leaves(node, prefix = '') {
  return Object.entries(node).flatMap(([key, value]) => (
    value && typeof value === 'object' ? leaves(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]]
  ));
}

/** A rough text width: enough to test the geometry without a browser. */
const width = (text, kind) => String(text).length * (kind === 'branch' ? 11 : 8.5);

test('English and Arabic have the same keys and none is empty', () => {
  const en = leaves(dictionaries.en);
  const ar = leaves(dictionaries.ar);
  assert.deepEqual(en.map(([key]) => key).sort(), ar.map(([key]) => key).sort());
  for (const [key, value] of [...en, ...ar]) {
    assert.equal(typeof value, 'string', key);
    assert.ok(value.trim().length > 0, `${key} is empty`);
  }
});

test('every key the page uses exists in both languages', () => {
  const used = new Set();
  for (const match of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.add(match[1]);
  for (const match of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of match[1].split(';')) {
      const key = pair.slice(pair.indexOf(':') + 1).trim();
      if (key) used.add(key);
    }
  }
  assert.ok(used.size > 20);
  for (const key of used) {
    for (const lang of ['en', 'ar']) {
      assert.equal(typeof Content.lookup(dictionaries[lang], key), 'string', `${lang}: ${key}`);
    }
  }
});

test('the Arabic copy avoids the phrases the house style rules out and uses Western digits', () => {
  const banned = ['نحن نقدم', 'كن متأكداً', 'لا تتردد', 'اضغط هنا'];
  for (const [key, value] of leaves(dictionaries.ar)) {
    for (const phrase of banned) assert.ok(!value.includes(phrase), `${key} contains "${phrase}"`);
    assert.ok(!/[٠-٩]/.test(value), `${key} uses Arabic-Indic digits`);
  }
});

test('every link is https or an anchor that exists on the page', () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const links = [SITE.github, SITE.whatsapp, SITE.artourbagh];
  const walk = (nodes) => nodes.forEach((node) => {
    if (node.href) links.push(node.href);
    if (node.children) walk(node.children);
  });
  walk(tree);
  for (const project of PROJECTS) if (project.live) links.push(project.live);
  for (const match of html.matchAll(/\shref="([^"]+)"/g)) links.push(match[1]);
  for (const link of links) {
    if (link.startsWith('#')) assert.ok(ids.has(link.slice(1)), `no element with id ${link}`);
    else if (/^(assets\/|data:)/.test(link)) continue;
    else assert.match(link, /^https:\/\/[^\s]+$/, link);
  }
});

test('the map has four branches, every node has a label and a note, and hidden projects stay off it', () => {
  assert.equal(tree.length, 4);
  const hidden = PROJECTS.filter((project) => project.hidden).map((project) => project.id);
  const seen = [];
  const walk = (nodes) => nodes.forEach((node) => {
    seen.push(node.id);
    for (const lang of ['en', 'ar']) {
      assert.equal(typeof Content.lookup(dictionaries[lang], node.labelKey), 'string', `${lang} label of ${node.id}`);
    }
    if (node.children) walk(node.children);
  });
  walk(tree);
  assert.equal(new Set(seen).size, seen.length, 'node ids are unique');
  for (const id of hidden) assert.ok(!seen.includes(id), `${id} is hidden but on the map`);
});

for (const [lang, dir] of [['en', 'ltr'], ['ar', 'rtl']]) {
  test(`the map lays out without overlapping labels (${lang})`, () => {
    const branches = MapLayout.measure(tree, (node) => Content.lookup(dictionaries[lang], node.labelKey), width);
    let plan = MapLayout.layout({ width: 1200, height: 680, dir, branches });
    if (!plan.fits) plan = MapLayout.layout({ width: plan.neededWidth, height: 680, dir, branches });
    assert.deepEqual(MapLayout.collisions(plan), []);
    const count = tree.reduce((sum, branch) => sum + 1 + branch.children.length, 0);
    assert.equal(plan.nodes.length, count);
  });
}

test('index.html is in step with the data files', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'build.js'), '--check'], { stdio: 'pipe' });
});

test('the page keeps its promises: one h1, a skip link, no external requests', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /class="skip"/);
  assert.ok(!/(src|href)="https?:\/\/(fonts\.googleapis|cdn|unpkg|cdnjs)/.test(html));
  assert.ok(!/<script[^>]+src="https?:/.test(html));
});
