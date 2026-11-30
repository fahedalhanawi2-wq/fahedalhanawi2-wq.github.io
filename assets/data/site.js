/*
 * Links and the shape of the mind map. The words live in messages.js
 * (keys `map.<id>.label` and `map.<id>.note`); projects live in projects.js.
 *
 * Branches are listed clockwise, starting at the top of the side the page
 * ends on (the right in English, the left in Arabic). The first half sits on
 * that side, the second half on the other.
 */
(function (root) {
  'use strict';

  var github = 'https://github.com/fahedalhanawi2-wq';

  root.SITE = {
    github: github,
    whatsapp: 'https://wa.me/9647863004260',
    phone: '+964 786 300 4260',
    artourbagh: 'https://site.unibo.it/artourbagh/en',

    map: [
      {
        id: 'studio',
        href: '#work',
        leaves: [
          { id: 'clinic', href: '#work' },
          { id: 'method', href: '#method' },
          { project: 'daad' },
        ],
      },
      {
        id: 'economics',
        href: '#projects',
        leaves: [
          { id: 'paper', href: '#paper' },
          { project: 'iraq-oil-fund-simulator' },
          { project: 'transfer-price-index' },
          { project: 'global-macro-tracker' },
          { project: 'baghdad-data-pipeline' },
        ],
      },
      {
        id: 'leadership',
        href: '#leadership',
        leaves: [
          { id: 'outreach', href: '#leadership' },
          { id: 'sports', href: '#leadership' },
          { id: 'social', href: '#leadership' },
          { id: 'camp', href: '#camp' },
          { id: 'challenge', href: '#challenge' },
        ],
      },
      {
        id: 'research',
        href: '#research',
        leaves: [
          { id: 'ambassador', href: 'https://site.unibo.it/artourbagh/en' },
          { id: 'survey', href: '#research' },
          { project: 'baghdad-heritage-map' },
        ],
      },
    ],
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
