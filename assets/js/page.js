/*
 * Starts the page: the two languages (daad), the mind map, and the small
 * amount of motion. Every part is optional. With scripts off the page is the
 * English text with the map as a list; with motion turned down in the system
 * settings nothing here moves.
 */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function motion() {
    return !still.matches;
  }

  // ---------- languages ----------

  var daad = window.Daad.createDaad({
    messages: window.Content.messages(window.MESSAGES, window.PROJECTS),
    default: 'en',
    locales: { ar: 'ar-IQ', en: 'en-GB' },
  });

  /** The first block still on screen, so a change of language can keep the reader's place. */
  function place() {
    var line = 80;
    var blocks = doc.querySelectorAll('main section, main section [id]');
    for (var i = 0; i < blocks.length; i += 1) {
      var box = blocks[i].getBoundingClientRect();
      if (box.bottom > line && box.height > 0) return { block: blocks[i], top: box.top };
    }
    return null;
  }

  function switchTo(lang) {
    var mark = window.scrollY > 40 ? place() : null;
    daad.set(lang); // also redraws the map, through the daad:change event
    if (mark) {
      var moved = mark.block.getBoundingClientRect().top - mark.top;
      if (Math.abs(moved) > 1) window.scrollBy({ top: moved, left: 0, behavior: 'instant' });
    }
  }

  // daad wires [data-daad-set] itself. This listener runs first only to wrap
  // the change in a cross-fade and to keep the reader's place.
  doc.addEventListener('click', function (event) {
    var control = event.target.closest ? event.target.closest('[data-daad-set]') : null;
    if (!control) return;
    var lang = control.getAttribute('data-daad-set');
    event.stopPropagation();
    event.preventDefault();
    if (lang === daad.lang) return;

    if (motion() && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(function () { switchTo(lang); });
      return;
    }
    switchTo(lang);
    if (motion()) {
      html.classList.add('lang-fade');
      setTimeout(function () { html.classList.remove('lang-fade'); }, 450);
    }
  }, true);

  // ---------- the mind map ----------

  var section = doc.getElementById('map');
  if (section && window.PortfolioMap && window.MapLayout) {
    try {
      window.portfolioMap = window.PortfolioMap.mount({
        section: section,
        stage: section.querySelector('[data-map-stage]'),
        caption: section.querySelector('[data-map-caption]'),
        toggle: section.querySelector('[data-map-toggle]'),
        tree: window.Content.tree(window.SITE, window.PROJECTS),
        t: daad.t,
        motion: motion,
      });
    } catch (error) {
      // The list is already on the page; make sure it is the one showing.
      section.setAttribute('data-view', 'list');
      if (window.console) console.error(error);
    }
  }
  html.classList.remove('plan-wait');

  // ---------- the small name in the bar ----------

  var name = doc.getElementById('hero-name');
  if (name && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      html.classList.toggle('is-scrolled', !entries[0].isIntersecting);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(name);
  } else {
    html.classList.add('is-scrolled');
  }

  // ---------- scroll reveals ----------
  //
  // Nothing is hidden when the page loads. The first real scroll hides only
  // what is still below the screen, and each piece then arrives as it is
  // reached. A reader who never scrolls, and a tool that captures the whole
  // page in one go, get every word.

  function reveals() {
    if (!motion() || !('IntersectionObserver' in window)) return;
    var items = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    // Pieces that share a parent arrive one after another.
    items.forEach(function (item) {
      var siblings = Array.prototype.filter.call(item.parentNode.children, function (child) {
        return child.hasAttribute('data-reveal');
      });
      item.style.setProperty('--i', Math.min(siblings.indexOf(item), 5));
    });

    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-wait');
        watcher.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    window.addEventListener('scroll', function arm() {
      window.removeEventListener('scroll', arm);
      var fold = window.innerHeight * 0.94;
      items.forEach(function (item) {
        if (item.getBoundingClientRect().top > fold) {
          item.classList.add('reveal-wait');
          watcher.observe(item);
        }
      });
    }, { passive: true });
  }
  reveals();

  // ---------- magnetic buttons ----------

  function magnets() {
    if (!motion() || !finePointer.matches) return;
    var buttons = Array.prototype.map.call(doc.querySelectorAll('[data-magnetic]'), function (button) {
      return { button: button, label: button.querySelector('.button__label'), x: 0, y: 0 };
    });
    if (!buttons.length) return;

    var reach = 64;
    var px = 0;
    var py = 0;
    var frame = 0;

    function pull() {
      frame = 0;
      buttons.forEach(function (item) {
        var box = item.button.getBoundingClientRect();
        if (box.bottom < -reach || box.top > window.innerHeight + reach) return;
        // Where the button rests, without the pull it has now.
        var cx = box.left + box.width / 2 - item.x;
        var cy = box.top + box.height / 2 - item.y;
        var dx = px - cx;
        var dy = py - cy;
        var inside = Math.abs(dx) < box.width / 2 + reach && Math.abs(dy) < box.height / 2 + reach;
        var x = inside ? dx * 0.22 : 0;
        var y = inside ? dy * 0.34 : 0;
        if (x === item.x && y === item.y) return;
        item.x = x;
        item.y = y;
        item.button.style.transform = x || y ? 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' : '';
        if (item.label) {
          item.label.style.transform = x || y ? 'translate3d(' + (x * 0.3).toFixed(1) + 'px,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
        }
      });
    }

    doc.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') return;
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(pull);
    }, { passive: true });
  }
  magnets();

  // ---------- parallax in the opening ----------

  function parallax() {
    var opening = doc.querySelector('.opening');
    if (!opening || !motion()) return;

    var want = { x: 0, y: 0, s: 0 };
    var have = { x: 0, y: 0, s: 0 };
    var frame = 0;

    function step() {
      have.x += (want.x - have.x) * 0.09;
      have.y += (want.y - have.y) * 0.09;
      have.s += (want.s - have.s) * 0.3;
      opening.style.setProperty('--px', have.x.toFixed(4));
      opening.style.setProperty('--py', have.y.toFixed(4));
      opening.style.setProperty('--sy', have.s.toFixed(1));
      var settled = Math.abs(want.x - have.x) < 0.002 && Math.abs(want.y - have.y) < 0.002 && Math.abs(want.s - have.s) < 0.5;
      frame = settled ? 0 : window.requestAnimationFrame(step);
    }

    function wake() {
      if (!frame) frame = window.requestAnimationFrame(step);
    }

    if (finePointer.matches) {
      opening.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'mouse') return;
        want.x = (event.clientX / window.innerWidth - 0.5) * 2;
        want.y = (event.clientY / window.innerHeight - 0.5) * 2;
        wake();
      }, { passive: true });
      opening.addEventListener('pointerleave', function () {
        want.x = 0;
        want.y = 0;
        wake();
      });
    }

    window.addEventListener('scroll', function () {
      want.s = Math.min(window.scrollY, 1400);
      wake();
    }, { passive: true });
  }
  parallax();

  // Handy in the console, and used by the browser checks.
  window.portfolio = { daad: daad };
})();
