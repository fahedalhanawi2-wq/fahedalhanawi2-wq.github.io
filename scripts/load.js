/*
 * Loads the data files and the shared scripts the way the browser does (each
 * one attaches itself to the global object) and hands them back as a module.
 * The build script and the tests both start here.
 */
'use strict';

const path = require('node:path');

const root = path.join(__dirname, '..');

[
  'assets/data/site.js',
  'assets/data/projects.js',
  'assets/data/messages.js',
  'assets/js/content.js',
  'assets/js/map-layout.js',
].forEach((file) => require(path.join(root, file)));

const { SITE, PROJECTS, MESSAGES, Content, MapLayout } = globalThis;

module.exports = {
  root,
  SITE,
  PROJECTS,
  MESSAGES,
  Content,
  MapLayout,
  /** One dictionary per language, project names and blurbs included. */
  dictionaries: Content.messages(MESSAGES, PROJECTS),
  /** The mind map as a tree. */
  tree: Content.tree(SITE, PROJECTS),
};
