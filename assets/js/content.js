/*
 * Turns the three data files (site.js, projects.js, messages.js) into the
 * things the page needs: one dictionary per language, the mind-map tree and
 * the project list. The browser, the build script and the tests all go
 * through this file, so there is one source of truth.
 */
(function (root) {
  'use strict';

  var GITHUB = 'https://github.com/fahedalhanawi2-wq';

  function repoUrl(project) {
    return GITHUB + '/' + project.repo;
  }

  /** Projects that may be shown. `hidden: true` in projects.js keeps one out. */
  function visibleProjects(projects) {
    return projects.filter(function (project) { return !project.hidden; });
  }

  /**
   * The dictionaries, with each visible project's name and blurb added under
   * `project.<id>`. Hidden projects are left out, so their words cannot reach
   * the page by accident.
   */
  function messages(base, projects) {
    var out = {};
    Object.keys(base).forEach(function (lang) {
      var copy = JSON.parse(JSON.stringify(base[lang]));
      copy.project = {};
      visibleProjects(projects).forEach(function (project) {
        copy.project[project.id] = { name: project[lang].name, blurb: project[lang].blurb };
      });
      out[lang] = copy;
    });
    return out;
  }

  function isExternal(href) {
    return /^https:\/\//.test(href);
  }

  /** `example.com` from `https://example.com/…`; empty for an in-page link. */
  function hostOf(href) {
    var match = /^https:\/\/([^/?#]+)/.exec(href);
    return match ? match[1].replace(/^www\./, '') : '';
  }

  /**
   * The mind map as a tree of plain nodes:
   * { id, kind: 'branch'|'leaf', labelKey, noteKey, href, external, host, children }
   * A leaf that points at a hidden project is dropped.
   */
  function tree(site, projects) {
    var byId = {};
    projects.forEach(function (project) { byId[project.id] = project; });

    return site.map.map(function (branch) {
      var children = [];
      branch.leaves.forEach(function (leaf) {
        if (leaf.project) {
          var project = byId[leaf.project];
          if (!project) throw new Error('Unknown project on the map: ' + leaf.project);
          if (project.hidden || !project.onMap) return;
          var href = project.live || repoUrl(project);
          children.push({
            id: project.id,
            kind: 'leaf',
            labelKey: 'project.' + project.id + '.name',
            noteKey: 'project.' + project.id + '.blurb',
            href: href,
            external: true,
            host: hostOf(href),
            children: [],
          });
          return;
        }
        children.push({
          id: leaf.id,
          kind: 'leaf',
          labelKey: 'map.' + leaf.id + '.label',
          noteKey: 'map.' + leaf.id + '.note',
          href: leaf.href,
          external: isExternal(leaf.href),
          host: hostOf(leaf.href),
          children: [],
        });
      });

      return {
        id: branch.id,
        kind: 'branch',
        labelKey: 'map.' + branch.id + '.label',
        noteKey: 'map.' + branch.id + '.note',
        href: branch.href,
        external: isExternal(branch.href),
        host: hostOf(branch.href),
        children: children,
      };
    });
  }

  /** Every node of the tree: each branch, followed by its leaves. */
  function flatten(nodes) {
    var list = [];
    nodes.forEach(function (branch) {
      list.push(branch);
      branch.children.forEach(function (leaf) { list.push(leaf); });
    });
    return list;
  }

  /** Read a nested key such as `map.clinic.label` from one dictionary. */
  function lookup(dictionary, key) {
    return key.split('.').reduce(function (node, part) {
      return node && typeof node === 'object' ? node[part] : undefined;
    }, dictionary);
  }

  /**
   * Every address the data points at, as { where, href }. Used by the tests,
   * which check that each one is https or an anchor that exists on the page.
   */
  function links(site, projects) {
    var list = [
      { where: 'site.github', href: site.github },
      { where: 'site.whatsapp', href: site.whatsapp },
      { where: 'site.artourbagh', href: site.artourbagh },
    ];
    site.map.forEach(function (branch) {
      list.push({ where: 'map.' + branch.id, href: branch.href });
      branch.leaves.forEach(function (leaf) {
        if (!leaf.project) list.push({ where: 'map.' + leaf.id, href: leaf.href });
      });
    });
    projects.forEach(function (project) {
      list.push({ where: 'project.' + project.id + '.repo', href: repoUrl(project) });
      if (project.live) list.push({ where: 'project.' + project.id + '.live', href: project.live });
    });
    return list;
  }

  root.Content = {
    github: GITHUB,
    repoUrl: repoUrl,
    visibleProjects: visibleProjects,
    messages: messages,
    tree: tree,
    flatten: flatten,
    lookup: lookup,
    links: links,
    isExternal: isExternal,
    hostOf: hostOf,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
