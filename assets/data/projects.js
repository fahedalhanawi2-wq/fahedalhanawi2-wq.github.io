/*
 * The project list. This is the only file to edit when a project's name,
 * one-line description or links change. After editing, run `npm run build`
 * so the static HTML in index.html picks the change up.
 *
 *   id      stable key, used in message keys (`project.<id>.name`)
 *   repo    repository name under https://github.com/fahedalhanawi2-wq/
 *   live    public page for the project, or null when there is none
 *   branch  which branch of the mind map it belongs to
 *   onMap   true shows it as a leaf on the mind map
 *   hidden  true keeps it off the page and off the map altogether. Use it
 *           for a project that is not finished; delete the line (or set it
 *           to false) when the project is ready to be shown.
 *
 * Keep each description to what the repository itself can back up: no
 * results, no counts, nothing that is not already true today.
 */
(function (root) {
  'use strict';

  root.PROJECTS = [
    {
      id: 'daad',
      repo: 'daad',
      live: 'https://fahedalhanawi2-wq.github.io/daad/',
      branch: 'studio',
      onMap: true,
      en: {
        name: 'daad',
        blurb: 'An open-source toolkit for bilingual Arabic/English static sites. About 3 KB gzipped, with 35 tests. This site uses it.',
      },
      ar: {
        name: 'daad',
        blurb: 'مجموعة أدوات مفتوحة المصدر للمواقع الثابتة بالعربية والإنجليزية. حجمها نحو 3 كيلوبايت بعد الضغط، ولها 35 اختباراً. وهذا الموقع يعمل بها.',
      },
    },
    {
      id: 'iraq-oil-fund-simulator',
      repo: 'iraq-oil-fund-simulator',
      live: 'https://fahedalhanawi2-wq.github.io/iraq-oil-fund-simulator/',
      branch: 'economics',
      onMap: true,
      en: {
        name: 'Oil Fund Simulator',
        blurb: 'An interactive counterfactual: what if Iraq had saved part of its oil revenue since 2005? Built on OPEC and Central Bank of Iraq data.',
      },
      ar: {
        name: 'محاكي صندوق النفط',
        blurb: 'تجربة تفاعلية عن سؤال افتراضي: ماذا لو ادّخر العراق جزءاً من عائدات نفطه منذ 2005؟ تعتمد على بيانات أوبك والبنك المركزي العراقي.',
      },
    },
    {
      id: 'transfer-price-index',
      repo: 'transfer-price-index',
      live: null,
      branch: 'economics',
      onMap: true,
      en: {
        name: 'Transfer Price Index',
        blurb: 'A price index of football transfer fees, 1992–2022, built with a hedonic regression on paid transfers in nine European leagues.',
      },
      ar: {
        name: 'مؤشر أسعار الانتقالات',
        blurb: 'مؤشر لأسعار انتقالات لاعبي كرة القدم بين 1992 و2022، مبني بانحدار هيدوني على الانتقالات المدفوعة في تسعة دوريات أوروبية.',
      },
    },
    {
      id: 'iraq-investment-challenge',
      repo: 'iraq-investment-challenge',
      live: 'https://fahedalhanawi2-wq.github.io/iraq-investment-challenge/',
      branch: 'leadership',
      onMap: false,
      en: {
        name: 'Investment Challenge engine',
        blurb: 'The scoring engine and leaderboard for the proposed Iraq Investment Challenge.',
      },
      ar: {
        name: 'محرّك تحدّي الاستثمار',
        blurb: 'محرّك احتساب النقاط ولوحة الترتيب لتحدّي الاستثمار العراقي المقترح.',
      },
    },
    {
      id: 'baghdad-heritage-map',
      repo: 'baghdad-heritage-map',
      live: 'https://fahedalhanawi2-wq.github.io/baghdad-heritage-map/',
      branch: 'research',
      onMap: true,
      en: {
        name: 'Baghdad Heritage Map',
        blurb: 'Twelve historic sites in Baghdad on one map, in English and Arabic, each with its dates and sources, and a walk through old Rusafa. An independent project.',
      },
      ar: {
        name: 'خريطة تراث بغداد',
        blurb: 'اثنا عشر موقعاً تاريخياً في بغداد على خريطة واحدة بالعربية والإنجليزية، لكل موقع تواريخه ومصادره، مع جولة مشياً في الرصافة القديمة. مشروع مستقل.',
      },
    },
    {
      id: 'global-macro-tracker',
      repo: 'Global-Macro-Tracker',
      live: null,
      branch: 'economics',
      onMap: true,
      en: {
        name: 'Global Macro Tracker',
        blurb: 'The S&P 500, crude oil and gold rebased to 100, in Python. Refreshed weekly.',
      },
      ar: {
        name: 'متتبّع الأسواق العالمية',
        blurb: 'مؤشر S&P 500 والنفط الخام والذهب بعد إعادتها إلى أساس 100، بلغة بايثون. يُحدَّث أسبوعياً.',
      },
    },
    {
      id: 'baghdad-data-pipeline',
      repo: 'Baghdad-Data-Pipeline',
      live: null,
      branch: 'economics',
      onMap: true,
      en: {
        name: 'Baghdad Data Pipeline',
        blurb: 'Hourly weather for Baghdad, collected by GitHub Actions since 5 March 2026.',
      },
      ar: {
        name: 'بيانات طقس بغداد',
        blurb: 'طقس بغداد كل ساعة، تجمعه GitHub Actions منذ 5 آذار 2026.',
      },
    },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
