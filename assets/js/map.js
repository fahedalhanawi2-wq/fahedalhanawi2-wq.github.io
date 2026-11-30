/*
 * Draws the mind map as an interactive SVG.
 *
 * The geometry comes from map-layout.js and the words from daad; this file
 * only measures the labels, draws, and answers the mouse, a finger and the
 * keyboard. If anything here fails, or the screen is too narrow for the plan,
 * the page keeps showing the same tree as a list.
 *
 * Every node is a real link inside the SVG:
 *   mouse     pointing at a node shows its note, a click follows the link
 *   touch     the first tap shows the note, the second follows the link
 *   keyboard  Tab or the arrow keys move between nodes, Enter follows the link
 */
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function make(name, attributes, parent) {
    var node = document.createElementNS(SVG_NS, name);
    if (attributes) {
      Object.keys(attributes).forEach(function (key) {
        var value = attributes[key];
        if (value !== null && value !== undefined) node.setAttribute(key, value);
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function debounce(run, wait) {
    var timer = 0;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(run, wait);
    };
  }

  /**
   * @param {object} options
   * @param {HTMLElement} options.section  the <section> that holds everything
   * @param {HTMLElement} options.stage    where the SVG goes
   * @param {HTMLElement} options.caption  the note under the map
   * @param {HTMLElement} options.toggle   the "show as a list" button
   * @param {Array} options.tree           from Content.tree()
   * @param {(key: string) => string} options.t  translate
   * @param {() => boolean} options.motion  false when motion must stay off
   */
  function mount(options) {
    var MapLayout = root.MapLayout;
    var section = options.section;
    var stage = options.stage;
    var caption = options.caption;
    var toggle = options.toggle;
    var tree = options.tree;
    var t = options.t;
    var motion = options.motion;

    var capTitle = caption.querySelector('[data-cap-title]');
    var capText = caption.querySelector('[data-cap-text]');
    var capWhere = caption.querySelector('[data-cap-where]');
    var capNote = caption.querySelector('[data-cap-note]');

    var content = {};          // id -> node of the content tree
    var order = [];            // ids in reading order
    tree.forEach(function (branch) {
      content[branch.id] = branch;
      order.push(branch.id);
      branch.children.forEach(function (leaf) {
        content[leaf.id] = leaf;
        order.push(leaf.id);
      });
    });

    var svg = null;
    var plan = null;           // the last layout
    var placed = {};           // id -> node of the layout
    var moves = {};            // id -> { up, down, left, right }
    var anchors = {};          // id -> <a>
    var groups = {};           // branch id -> <g>
    var paths = {};            // id -> the road (branch) or lane (leaf) that reaches it
    var pulses = null;
    var active = null;
    var pinned = null;         // a node held open by a tap
    var pointer = 'mouse';
    var wantsList = false;     // the reader asked for the list
    var lastWidth = -1;         // of the section, when the map was last drawn
    var greeted = false;
    var live = false;

    // ---------- drawing ----------

    function showList(canSwitch) {
      section.setAttribute('data-view', 'list');
      stage.hidden = true;
      caption.hidden = true;
      stage.textContent = '';
      svg = null;
      active = null;
      pinned = null;
      setToggle(canSwitch, 'list');
    }

    function setToggle(visible, view) {
      if (!toggle) return;
      toggle.hidden = !visible;
      Array.prototype.forEach.call(toggle.querySelectorAll('[data-when]'), function (label) {
        label.hidden = label.getAttribute('data-when') !== view;
      });
    }

    function draw() {
      var hadFocus = svg && svg.contains(document.activeElement)
        ? document.activeElement.getAttribute('data-id')
        : null;
      var wasActive = active;
      var wasPinned = pinned;

      // The stage has to be on the page to be measured.
      section.setAttribute('data-view', 'map');
      stage.hidden = false;
      caption.hidden = false;
      stage.textContent = '';
      active = null;
      pinned = null;

      var dir = document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr';
      svg = make('svg', {
        class: 'map',
        role: 'group',
        'aria-labelledby': 'map-title',
        'aria-describedby': 'map-keys',
      }, stage);

      var probes = {
        branch: make('text', { class: 'map-probe map-probe--branch', 'aria-hidden': 'true' }, svg),
        leaf: make('text', { class: 'map-probe map-probe--leaf', 'aria-hidden': 'true' }, svg),
      };
      function width(text, kind) {
        probes[kind].textContent = text;
        return probes[kind].getComputedTextLength();
      }

      var branches = MapLayout.measure(tree, function (node) { return t(node.labelKey); }, width);
      var room = stage.clientWidth;
      var tall = Math.max(540, Math.min(720, window.innerHeight - 190));
      plan = MapLayout.layout({ width: room, height: tall, dir: dir, branches: branches });

      lastWidth = section.clientWidth;

      if (!plan.fits) {
        // A little too narrow: draw at full size and let the SVG scale down.
        // Much too narrow: the list reads better than small type.
        if (room / plan.neededWidth < 0.86) {
          showList(false);
          return false;
        }
        plan = MapLayout.layout({ width: plan.neededWidth, height: tall, dir: dir, branches: branches });
      }

      if (wantsList) {
        showList(true);
        return false;
      }

      probes.branch.remove();
      probes.leaf.remove();
      render(branches, dir);
      setToggle(true, 'map');

      if (hadFocus && anchors[hadFocus]) anchors[hadFocus].focus({ preventScroll: true });
      if (wasPinned && anchors[wasPinned]) pin(wasPinned);
      else if ((hadFocus || wasActive) && anchors[hadFocus || wasActive]) activate(hadFocus || wasActive, true);
      else showNote(null);
      return true;
    }

    function render(branches, dir) {
      var c = plan.centre;
      var sizes = {};
      branches.forEach(function (branch) {
        sizes[branch.id] = branch;
        branch.leaves.forEach(function (leaf) { sizes[leaf.id] = leaf; });
      });

      placed = {};
      plan.nodes.forEach(function (node) { placed[node.id] = node; });
      moves = MapLayout.neighbours(plan);
      anchors = {};
      groups = {};
      paths = {};

      svg.setAttribute('viewBox', '0 0 ' + plan.width + ' ' + plan.height);
      svg.setAttribute('width', plan.width);
      svg.setAttribute('height', plan.height);

      // Rings: three faint ones far out, the two walls, and a slow dial.
      var far = make('g', { class: 'map-far', 'aria-hidden': 'true' }, svg);
      [96, 214, 352, 520].forEach(function (extra) {
        make('circle', { cx: c.x, cy: c.y, r: plan.radius + extra }, far);
      });
      var walls = make('g', { class: 'map-walls', 'aria-hidden': 'true' }, svg);
      make('circle', { cx: c.x, cy: c.y, r: plan.rings[1] }, walls);
      make('circle', { cx: c.x, cy: c.y, r: plan.rings[2] }, walls);
      var around = 2 * Math.PI * plan.rings[3];
      var ticks = Math.round(around / 13);
      make('circle', {
        class: 'map-dial',
        cx: c.x,
        cy: c.y,
        r: plan.rings[3],
        'stroke-dasharray': '1.2 ' + (around / ticks - 1.2).toFixed(3),
      }, walls);

      // Roads and lanes.
      var links = make('g', { 'aria-hidden': 'true' }, svg);
      plan.links.forEach(function (link) {
        paths[link.to] = make('path', {
          class: link.depth === 1 ? 'map-road' : 'map-lane',
          d: link.d,
        }, links);
      });
      pulses = make('g', { 'aria-hidden': 'true' }, svg);

      // The centre: the name.
      var centre = make('g', { class: 'map-centre', 'aria-hidden': 'true' }, svg);
      make('circle', { class: 'map-centre__ring', cx: c.x, cy: c.y, r: plan.rings[0] }, centre);
      make('circle', { cx: c.x, cy: c.y, r: c.r }, centre);
      var words = t('name').split(/\s+/);
      var nameSize = 34;
      var nameProbe = make('text', { 'font-size': nameSize, visibility: 'hidden' }, centre);
      var widest = words.reduce(function (most, word) {
        nameProbe.textContent = word;
        return Math.max(most, nameProbe.getComputedTextLength());
      }, 1);
      nameProbe.remove();
      nameSize = Math.min(nameSize, Math.floor((nameSize * c.r * 1.5) / widest));
      var nameLeading = nameSize * (dir === 'rtl' ? 1.34 : 1.02);
      words.forEach(function (word, index) {
        make('text', {
          x: c.x,
          y: c.y + (index - (words.length - 1) / 2) * nameLeading,
          'font-size': nameSize,
        }, centre).textContent = word;
      });

      // The nodes, as a nested list of links.
      var list = make('g', { role: 'list' }, svg);
      tree.forEach(function (branch) {
        var group = make('g', { class: 'map-group', role: 'listitem' }, list);
        groups[branch.id] = group;
        drawBranch(branch, sizes[branch.id], group);
        var leaves = make('g', { role: 'list' }, group);
        branch.children.forEach(function (leaf) {
          drawLeaf(leaf, sizes[leaf.id], make('g', { role: 'listitem' }, leaves), dir);
        });
      });

      svg.addEventListener('pointerover', onPointerOver);
      svg.addEventListener('pointerleave', onPointerLeave);
      svg.addEventListener('pointerdown', onPointerDown);
      svg.addEventListener('click', onClick);
      svg.addEventListener('focusin', onFocusIn);
      svg.addEventListener('focusout', onFocusOut);
      svg.addEventListener('keydown', onKeyDown);
    }

    function link(node, kind, parent) {
      var label = t(node.labelKey);
      var anchor = make('a', {
        class: 'map-node map-node--' + kind,
        href: node.href,
        target: node.external ? '_blank' : null,
        rel: node.external ? 'noopener' : null,
        tabindex: '0',
        'data-id': node.id,
        'aria-label': node.external ? label + ' ' + t('a11y.newTab') : label,
      }, parent);
      make('desc', null, anchor).textContent = t(node.noteKey);
      anchors[node.id] = anchor;
      return anchor;
    }

    function drawBranch(branch, size, parent) {
      var at = placed[branch.id];
      var box = at.box;
      var anchor = link(branch, 'branch', parent);
      var corner = Math.min(box.h / 2, 24);
      make('rect', { class: 'halo', x: box.x - 5, y: box.y - 5, width: box.w + 10, height: box.h + 10, rx: corner + 5 }, anchor);
      make('rect', { class: 'plate', x: box.x, y: box.y, width: box.w, height: box.h, rx: corner }, anchor);
      var text = make('text', { x: at.x, y: at.y }, anchor);
      size.lines.forEach(function (line, index) {
        make('tspan', {
          x: at.x,
          y: at.y + (index - (size.lines.length - 1) / 2) * size.lineHeight,
        }, text).textContent = line;
      });
    }

    function drawLeaf(leaf, size, parent, dir) {
      var at = placed[leaf.id];
      var box = at.box;
      var anchor = link(leaf, 'leaf', parent);
      var outward = at.side > 0;
      // The edge of the text that sits next to the dot. In right-to-left text
      // "start" is the right-hand edge, so the anchor swaps with the direction.
      var edge = outward ? box.x + size.textOffset : box.x + box.w - size.textOffset;
      var startsAtEdge = outward === (dir === 'ltr');

      make('rect', { class: 'hit', x: box.x - 8, y: box.y - 6, width: box.w + 16, height: box.h + 12 }, anchor);
      make('rect', { class: 'halo', x: box.x - 9, y: box.y - 3, width: box.w + 18, height: box.h + 6, rx: 10 }, anchor);
      make('circle', { class: 'dot', cx: at.dot.x, cy: at.dot.y, r: at.dot.r }, anchor);
      var text = make('text', { x: edge, y: at.y, 'text-anchor': startsAtEdge ? 'start' : 'end' }, anchor);
      size.lines.forEach(function (line, index) {
        make('tspan', {
          x: edge,
          y: at.y + (index - (size.lines.length - 1) / 2) * size.lineHeight,
        }, text).textContent = line;
      });
    }

    // ---------- the note under the map ----------

    function showNote(id) {
      if (!id) {
        caption.classList.remove('has-note');
        capNote.setAttribute('aria-hidden', 'true');
        return;
      }
      var node = content[id];
      capTitle.textContent = t(node.labelKey);
      capText.textContent = t(node.noteKey);
      capWhere.textContent = '';
      if (node.external) {
        var host = document.createElement('bdi');
        host.setAttribute('dir', 'ltr');
        host.textContent = node.host;
        capWhere.appendChild(host);
        capWhere.appendChild(document.createTextNode(' ' + t('a11y.newTab')));
      } else {
        capWhere.textContent = t('map.here');
      }
      if (pinned === id) {
        // A finger cannot hover, so the note carries the way onward itself.
        var go = document.createElement('a');
        go.className = 'link';
        go.href = node.href;
        if (node.external) {
          go.target = '_blank';
          go.rel = 'noopener';
        }
        go.textContent = t(node.external ? 'map.open' : 'map.go');
        capWhere.appendChild(go);
      }
      capNote.removeAttribute('aria-hidden');
      caption.classList.add('has-note');
    }

    function clear() {
      if (!svg) return;
      svg.classList.remove('has-active');
      Array.prototype.forEach.call(svg.querySelectorAll('.is-on, .is-active'), function (node) {
        node.classList.remove('is-on', 'is-active');
      });
    }

    function activate(id, quiet) {
      if (!svg || !anchors[id]) return;
      if (active === id) {
        showNote(id);
        return;
      }
      clear();
      active = id;
      var at = placed[id];
      var branchId = at.parent || id;
      svg.classList.add('has-active');
      groups[branchId].classList.add('is-on');
      anchors[branchId].classList.add('is-on');
      anchors[id].classList.add('is-on', 'is-active');
      paths[branchId].classList.add('is-on');
      if (at.parent) {
        paths[id].classList.add('is-on');
      } else {
        content[id].children.forEach(function (leaf) { paths[leaf.id].classList.add('is-on'); });
      }
      showNote(id);
      if (!quiet) pulse(id, false);
    }

    function deactivate() {
      clear();
      active = null;
      pinned = null;
      showNote(null);
    }

    function pin(id) {
      pinned = id;
      activate(id, false);
      showNote(id);
    }

    // ---------- pulses: a small light that runs out from the centre ----------

    function run(path, delay, duration, soft) {
      var length = path.getTotalLength();
      var dash = Math.min(30, length * 0.4);
      var light = make('path', { class: 'map-pulse', d: path.getAttribute('d') }, pulses);
      light.style.strokeDasharray = dash + ' ' + (length + dash);
      var peak = soft ? 0.55 : 1;
      var animation = light.animate([
        { strokeDashoffset: dash, opacity: 0 },
        { opacity: peak, offset: 0.2 },
        { opacity: peak, offset: 0.75 },
        { strokeDashoffset: -length, opacity: 0 },
      ], { duration: duration, delay: delay, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'backwards' });
      animation.onfinish = animation.oncancel = function () { light.remove(); };
    }

    function pulse(id, soft, delay) {
      if (!svg || !motion() || !paths[id] || typeof svg.animate !== 'function') return;
      var at = placed[id];
      var wait = delay || 0;
      if (!at.parent) {
        run(paths[id], wait, 520, soft);
        return;
      }
      run(paths[at.parent], wait, 420, soft);
      run(paths[id], wait + 300, 560, soft);
      var dot = anchors[id].querySelector('.dot');
      dot.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.9)', offset: 0.4 },
        { transform: 'scale(1)' },
      ], { duration: 520, delay: wait + 760, easing: 'ease-out' });
    }

    /** Once, when the map first comes into view: every road lights up in turn. */
    function greet() {
      if (greeted || !svg || !motion()) return;
      greeted = true;
      var leaves = plan.nodes.filter(function (node) { return node.kind === 'leaf'; });
      leaves.sort(function (a, b) {
        return Math.atan2(a.y - plan.centre.y, a.x - plan.centre.x) - Math.atan2(b.y - plan.centre.y, b.x - plan.centre.x);
      });
      leaves.forEach(function (leaf, index) { pulse(leaf.id, false, 120 + index * 70); });
    }

    /** Now and then, while the map is on screen and nobody is using it. */
    function idle() {
      if (!svg || !live || active || document.hidden || !motion()) return;
      var leaves = plan.nodes.filter(function (node) { return node.kind === 'leaf'; });
      if (leaves.length) pulse(leaves[Math.floor(Math.random() * leaves.length)].id, true);
    }

    // ---------- mouse, touch, keyboard ----------

    function nodeOf(target) {
      var anchor = target && target.closest ? target.closest('.map-node') : null;
      return anchor && svg && svg.contains(anchor) ? anchor.getAttribute('data-id') : null;
    }

    function onPointerOver(event) {
      if (event.pointerType !== 'mouse') return;
      var id = nodeOf(event.target);
      if (id) {
        pinned = null;
        activate(id, false);
      }
    }

    function onPointerLeave(event) {
      if (event.pointerType !== 'mouse') return;
      var focused = nodeOf(document.activeElement);
      if (focused && document.activeElement.matches(':focus-visible')) activate(focused, true);
      else deactivate();
    }

    function onPointerDown(event) {
      pointer = event.pointerType || 'mouse';
    }

    function onClick(event) {
      var id = nodeOf(event.target);
      if (!id) return;
      if ((pointer === 'touch' || pointer === 'pen') && pinned !== id) {
        event.preventDefault();
        pin(id);
      }
    }

    function onFocusIn(event) {
      var id = nodeOf(event.target);
      if (id && pinned !== id) activate(id, false);
    }

    function onFocusOut(event) {
      if (svg && svg.contains(event.relatedTarget)) return;
      if (!pinned) deactivate();
    }

    var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

    function onKeyDown(event) {
      var id = nodeOf(event.target);
      if (!id || event.altKey || event.ctrlKey || event.metaKey) return;
      pointer = 'key';
      var next = null;
      if (KEYS[event.key]) next = moves[id][KEYS[event.key]];
      else if (event.key === 'Home') next = order[0];
      else if (event.key === 'End') next = order[order.length - 1];
      else if (event.key === 'Escape') { deactivate(); return; }
      else return;
      event.preventDefault(); // the arrows steer the map, not the page
      if (next && anchors[next]) anchors[next].focus();
    }

    document.addEventListener('pointerdown', function (event) {
      if (pinned && !section.contains(event.target)) deactivate();
    });

    // ---------- keeping up with the page ----------

    if (toggle) {
      toggle.addEventListener('click', function () {
        wantsList = !wantsList;
        draw();
        toggle.focus({ preventScroll: true });
      });
    }

    var redraw = debounce(function () { draw(); }, 140);

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        if (Math.abs(section.clientWidth - lastWidth) > 1) redraw();
      }).observe(section);
    } else {
      window.addEventListener('resize', redraw);
    }

    document.addEventListener('daad:change', function () { draw(); });

    if (document.fonts && document.fonts.addEventListener) {
      // Labels are measured in the real typefaces, so measure again when one arrives.
      document.fonts.addEventListener('loadingdone', redraw);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          live = entry.isIntersecting;
          section.classList.toggle('is-live', live);
          if (entry.intersectionRatio >= 0.5) greet();
        });
      }, { threshold: [0, 0.5] }).observe(stage);
    } else {
      live = true;
      section.classList.add('is-live');
    }

    setInterval(idle, 4800);

    var drawn = draw();
    document.documentElement.classList.remove('plan-wait');

    return {
      draw: draw,
      drawn: drawn,
      /** For the tests in a browser: the layout as last drawn. */
      plan: function () { return plan; },
    };
  }

  root.PortfolioMap = { mount: mount };
})(window);
