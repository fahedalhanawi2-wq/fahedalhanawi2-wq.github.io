#!/usr/bin/env node
/*
 * npm run build
 *
 * Refreshes index.html from the data files, so that a visitor without
 * JavaScript (and a search engine) reads the same words as everyone else.
 * The page's structure stays hand-written; this script only fills it in:
 *
 *   data-i18n="key"            the element's text, in English
 *   data-i18n-attr="a:key"     the attribute, in English
 *   data-link="whatsapp"       href, from assets/data/site.js
 *   data-link="repo:<id>"      href of a project's repository
 *   data-site="phone"          text, from assets/data/site.js
 *   <!-- build:map -->         the mind map as a nested list
 *   <!-- build:projects -->    one row per visible project
 *
 * `node scripts/build.js --check` changes nothing and fails if index.html is
 * out of date. The tests run it that way.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { root, SITE, PROJECTS, Content, dictionaries, tree } = require('./load.js');

const PAGE = path.join(root, 'index.html');

function english(key) {
  const value = Content.lookup(dictionaries.en, key);
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`index.html uses "${key}", which has no English text in the data files.`);
  }
  const arabic = Content.lookup(dictionaries.ar, key);
  if (typeof arabic !== 'string' || !arabic.trim()) {
    throw new Error(`"${key}" has no Arabic text in the data files.`);
  }
  return value;
}

function escapeText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

/** Set one attribute inside the text of an opening tag. */
function setAttribute(tag, name, value) {
  const existing = new RegExp(`(\\s${name}=")[^"]*(")`);
  if (existing.test(tag)) {
    return tag.replace(existing, (whole, before, after) => before + escapeAttribute(value) + after);
  }
  return tag.replace(/\s*>$/, ` ${name}="${escapeAttribute(value)}">`);
}

function count(html, pattern) {
  return (html.match(pattern) || []).length;
}

// --- links and plain values from site.js ---

function linkFor(name) {
  if (name.startsWith('repo:')) {
    const id = name.slice(5);
    const project = Content.visibleProjects(PROJECTS).find((item) => item.id === id);
    if (!project) throw new Error(`data-link="${name}": no visible project with that id.`);
    return Content.repoUrl(project);
  }
  const href = SITE[name];
  if (typeof href !== 'string' || !Content.isExternal(href)) {
    throw new Error(`data-link="${name}": site.js has no https address under that name.`);
  }
  return href;
}

const SITE_TEXT = {
  phone: () => SITE.phone,
  githubHost: () => SITE.github.replace(/^https:\/\//, ''),
};

// --- the generated parts ---

function lines(indent, rows) {
  return rows.map(([depth, row]) => indent + '  '.repeat(depth) + row).join('\n');
}

function newTabNote() {
  return `<span class="sr-only" data-i18n="a11y.newTab">${escapeText(english('a11y.newTab'))}</span>`;
}

function nodeLink(node, className) {
  const cls = className ? ` class="${className}"` : '';
  const label = escapeText(english(node.labelKey));
  if (node.external) {
    return `<a${cls} href="${escapeAttribute(node.href)}" target="_blank" rel="noopener">` +
      `<span data-i18n="${node.labelKey}">${label}</span> ${newTabNote()}</a>`;
  }
  return `<a${cls} href="${escapeAttribute(node.href)}" data-i18n="${node.labelKey}">${label}</a>`;
}

function nodeNote(node) {
  return `<p class="tree__note" data-i18n="${node.noteKey}">${escapeText(english(node.noteKey))}</p>`;
}

function mapRegion(indent) {
  const rows = [
    [0, '<div class="tree">'],
    [1, `<p class="tree__centre" aria-hidden="true"><span data-i18n="name">${escapeText(english('name'))}</span></p>`],
    [1, '<ul class="tree__branches">'],
  ];
  tree.forEach((branch) => {
    rows.push([2, '<li class="tree__branch">']);
    rows.push([3, nodeLink(branch, 'tree__title')]);
    rows.push([3, nodeNote(branch)]);
    rows.push([3, '<ul class="tree__leaves">']);
    branch.children.forEach((leaf) => {
      rows.push([4, '<li>']);
      rows.push([5, nodeLink(leaf)]);
      rows.push([5, nodeNote(leaf)]);
      rows.push([4, '</li>']);
    });
    rows.push([3, '</ul>']);
    rows.push([2, '</li>']);
  });
  rows.push([1, '</ul>']);
  rows.push([0, '</div>']);
  return lines(indent, rows);
}

function projectsRegion(indent) {
  const rows = [
    [0, `<span id="new-tab" hidden data-i18n="a11y.newTab">${escapeText(english('a11y.newTab'))}</span>`],
    [0, '<ul class="index">'],
  ];
  Content.visibleProjects(PROJECTS).forEach((project) => {
    const id = `project-${project.id}`;
    const link = (kind, href, key) =>
      `<a class="link" id="${id}-${kind}" aria-labelledby="${id}-${kind} ${id} new-tab" ` +
      `href="${escapeAttribute(href)}" target="_blank" rel="noopener" data-i18n="${key}">${escapeText(english(key))}</a>`;

    rows.push([1, '<li class="index__row" data-reveal>']);
    rows.push([2, `<h3 class="index__name" id="${id}" data-i18n="project.${project.id}.name">${escapeText(english(`project.${project.id}.name`))}</h3>`]);
    rows.push([2, `<p class="index__blurb" data-i18n="project.${project.id}.blurb">${escapeText(english(`project.${project.id}.blurb`))}</p>`]);
    rows.push([2, '<p class="index__links">']);
    rows.push([3, link('code', Content.repoUrl(project), 'projects.code')]);
    if (project.live) rows.push([3, link('live', project.live, 'projects.live')]);
    rows.push([2, '</p>']);
    rows.push([1, '</li>']);
  });
  rows.push([0, '</ul>']);
  return lines(indent, rows);
}

const REGIONS = { map: mapRegion, projects: projectsRegion };

// --- the fill ---

function build(html) {
  let out = html;

  // 1. Generated regions.
  out = out.replace(
    /([ \t]*)<!-- build:([\w-]+) -->[\s\S]*?<!-- \/build:\2 -->/g,
    (whole, indent, name) => {
      if (!REGIONS[name]) throw new Error(`Unknown region "build:${name}" in index.html.`);
      return `${indent}<!-- build:${name} -->\n${REGIONS[name](indent)}\n${indent}<!-- /build:${name} -->`;
    },
  );
  Object.keys(REGIONS).forEach((name) => {
    if (!out.includes(`<!-- build:${name} -->`)) throw new Error(`index.html has lost its "build:${name}" region.`);
  });

  // 2. Text. An element with data-i18n holds text only, exactly as daad treats it.
  const TEXT = /(<([a-zA-Z][\w-]*)\b[^<>]*\sdata-i18n="([^"]+)"[^<>]*>)([^<]*)(<\/\2>)/g;
  const filled = count(out, TEXT);
  const marked = count(out, /\sdata-i18n="/g);
  if (filled !== marked) {
    throw new Error(`${marked - filled} element(s) with data-i18n contain other tags. Give the text its own <span data-i18n>.`);
  }
  out = out.replace(TEXT, (whole, open, tag, key, old, close) => open + escapeText(english(key)) + close);

  // 3. Attributes.
  out = out.replace(/<[a-zA-Z][^<>]*\sdata-i18n-attr="([^"]+)"[^<>]*>/g, (tag, spec) => {
    let next = tag;
    spec.split(';').forEach((pair) => {
      const split = pair.indexOf(':');
      if (split < 1) return;
      next = setAttribute(next, pair.slice(0, split).trim(), english(pair.slice(split + 1).trim()));
    });
    return next;
  });

  // 4. Links and plain values from site.js.
  out = out.replace(/<a\b[^<>]*\sdata-link="([^"]+)"[^<>]*>/g, (tag, name) => setAttribute(tag, 'href', linkFor(name)));
  out = out.replace(
    /(<([a-zA-Z][\w-]*)\b[^<>]*\sdata-site="([^"]+)"[^<>]*>)([^<]*)(<\/\2>)/g,
    (whole, open, tag, name, old, close) => {
      if (!SITE_TEXT[name]) throw new Error(`data-site="${name}": unknown value.`);
      return open + escapeText(SITE_TEXT[name]()) + close;
    },
  );

  return out;
}

function main() {
  const check = process.argv.includes('--check');
  const before = fs.readFileSync(PAGE, 'utf8');
  const after = build(before);

  if (before === after) {
    console.log('index.html is up to date.');
    return;
  }
  if (check) {
    console.error('index.html is out of date with the data files. Run `npm run build`.');
    process.exitCode = 1;
    return;
  }
  fs.writeFileSync(PAGE, after);
  console.log('index.html refreshed from the data files.');
}

if (require.main === module) main();

module.exports = { build };
