/*
 * Every sentence on the page, in English and Arabic.
 * Edit the words here, then run `npm run build` so index.html (which carries
 * the English text for visitors without JavaScript) stays in step.
 *
 * Project names and descriptions are not here: they live in projects.js.
 *
 * Two rules for anything added to this file:
 *
 * 1. Only what is true today, and nothing that names the school, the client
 *    or other personal details. A proposal is a proposal.
 *
 * 2. Plain text only. Web addresses and phone numbers do not go inside these
 *    sentences: the page prints them itself, wrapped so that they read left
 *    to right inside Arabic text.
 *
 * Arabic: Modern Standard Arabic that reads naturally in Iraq, sentences that
 * open with the verb, Western digits, Iraqi month names (آذار، أيار، حزيران).
 */
(function (root) {
  'use strict';

  root.MESSAGES = {
    en: {
      name: 'Fahed Alhanawi',
      meta: {
        title: 'Fahed Alhanawi, web designer in Baghdad',
        description: 'Fahed Alhanawi designs and builds websites in Arabic and English for businesses in Baghdad. On this page: his web design work, his work with ArTourBagh (a University of Bologna project in Baghdad), student leadership, and projects on GitHub.',
      },
      a11y: {
        skip: 'Skip to content',
        skipMap: 'Skip the map',
        newTab: '(opens in a new tab)',
      },
      nav: {
        label: 'Sections',
        work: 'Work',
        research: 'Research',
        leadership: 'Leadership',
        projects: 'Projects',
        contact: 'Contact',
        whatsapp: 'WhatsApp',
      },
      lang: {
        label: 'Language',
      },
      hero: {
        lede: 'I design and build websites in Arabic and English for businesses in Baghdad.',
        sub: 'I work solo as a freelance web designer and developer, and I am a student in Baghdad. The map holds the rest: a heritage survey, student leadership and economics projects.',
        cta: 'Message me on WhatsApp',
        secondary: 'See the projects',
      },
      map: {
        title: 'Mind map of my work',
        keys: 'Use the arrow keys or Tab to move between the items of the map. Enter opens the item.',
        hint: 'Point at any part of the map to read about it, or move through it with the arrow keys.',
        hintTouch: 'Tap any part of the map to read about it.',
        plan: 'The plan borrows from Baghdad’s Round City: one centre, four gates.',
        here: 'On this page',
        go: 'Go to this part of the page',
        open: 'Open the link',
        asList: 'Show the map as a list',
        asMap: 'Show the list as a map',
        studio: {
          label: 'Web design',
          note: 'Websites in Arabic and English for businesses in Baghdad. I run my own web design business.',
        },
        clinic: {
          label: 'Dental clinic website',
          note: 'A website in Arabic and English for a dental clinic in Baghdad. The website is live, and I look after it.',
        },
        method: {
          label: 'How I work',
          note: 'I research the business, plan the site and write the build brief, build with Claude Code, then test and deploy it myself.',
        },
        economics: {
          label: 'Economics and data',
          note: 'A research paper in progress, and projects with their code on GitHub.',
        },
        paper: {
          label: 'Oil fund paper',
          note: 'Should Iraq save part of its oil revenue in a Norway-style fund? A research paper, in progress.',
        },
        leadership: {
          label: 'Leadership',
          note: 'Three years of leadership roles in my school’s student organization.',
        },
        outreach: {
          label: 'Head of Outreach, 2026–27',
          note: 'My current role in the student organization.',
        },
        sports: {
          label: 'Head of Sports, 2025–26',
          note: 'Organised sports tournaments, including football tournaments.',
        },
        social: {
          label: 'Head of Social Responsibility, 2024–25',
          note: 'Ran donation campaigns, including a back-to-school drive and a Ramadan iftar campaign.',
        },
        camp: {
          label: 'Regional leadership camp',
          note: 'Selected three years running to represent my school at a regional student leadership camp.',
        },
        challenge: {
          label: 'Iraq Investment Challenge',
          note: 'An inter-school virtual stock market competition I proposed for schools in Baghdad, Erbil and Sulaymaniyah. Proposed, in development.',
        },
        research: {
          label: 'Research and heritage',
          note: 'My work with ArTourBagh, a University of Bologna project on archaeology and cultural tourism in Baghdad.',
        },
        ambassador: {
          label: 'Young Heritage Ambassador',
          note: 'The first Young Heritage Ambassador of ArTourBagh. The link goes to the project’s website.',
        },
        survey: {
          label: 'Student heritage survey',
          note: 'A statistical survey I designed and led, asking students what Iraqi heritage means to them.',
        },
      },
      work: {
        title: 'A website for a dental clinic in Baghdad',
        p1: 'I run my own web design business in Baghdad. For a dental clinic here, I designed and built a website in Arabic and English, from the first plan to the live site.',
        builtTitle: 'What I built',
        built: 'The clinic’s website is in Arabic and English. It has profile pages for the doctors, pages for the services, a gallery, and an appointment form that goes to the clinic’s WhatsApp.',
        ruleTitle: 'One rule',
        rule: 'The gallery shows only the clinic’s own patients. I do not use stock before-and-after photos, on principle.',
        afterTitle: 'After launch',
        after: 'I also look after the clinic’s domain, its hosting and its Google Business listing.',
        demo: 'I build a working demo of a website before I show it to a business.',
      },
      method: {
        title: 'How I work',
        intro: 'I say plainly how these websites are made.',
        s1: { title: 'Research', text: 'I research the business first.' },
        s2: { title: 'Plan and brief', text: 'I plan the site and write the build brief.' },
        s3: { title: 'Build', text: 'I build from that brief with Claude Code, an AI coding tool. The result is a static site: HTML, CSS and JavaScript.' },
        s4: { title: 'Test and deploy', text: 'I test the site and deploy it myself. It is hosted on Netlify.' },
        close: 'The research, the plan, the brief and the testing are my work. The code is written with AI assistance. I say so here because a client or a reader should know.',
      },
      research: {
        title: 'Research and heritage',
        artTitle: 'ArTourBagh',
        art1: 'ArTourBagh is a University of Bologna project on archaeology and cultural tourism in Baghdad.',
        art2: 'I am the project’s first Young Heritage Ambassador, and I designed and led a statistical survey of students about what Iraqi heritage means to them.',
        artLink: 'Visit the project’s website',
        paperTitle: 'An economics paper, in progress',
        paper: 'I am writing a research paper on one question: should Iraq save part of its oil revenue in a fund, the way Norway does? The Oil Fund Simulator, listed under Projects, puts the same question as a what-if.',
      },
      leadership: {
        title: 'Leadership',
        intro: 'For three years I have held leadership roles in my school’s student organization.',
        y1: { year: '2024–25', role: 'Head of Social Responsibility', text: 'I ran donation campaigns, including a back-to-school drive and a Ramadan iftar campaign.' },
        y2: { year: '2025–26', role: 'Head of Sports', text: 'I organised sports tournaments, including football tournaments.' },
        y3: { year: '2026–27', role: 'Head of Outreach', text: 'My current role.' },
        campTitle: 'Regional leadership camp',
        camp: 'Three years running, I was selected to represent my school at a regional student leadership camp.',
        challengeTitle: 'Iraq Investment Challenge',
        status: 'Proposed, in development',
        challenge: 'I proposed an inter-school virtual stock market competition for schools in Baghdad, Erbil and Sulaymaniyah. It has not run. Its scoring engine and leaderboard are on GitHub.',
        challengeLink: 'See the code on GitHub',
      },
      projects: {
        title: 'Projects',
        intro: 'The code for these is on GitHub. I designed and directed them and built them with Claude Code, the way I build websites.',
        code: 'Code',
        live: 'Live page',
      },
      contact: {
        title: 'Start with a message',
        text: 'If your business in Baghdad needs a website in Arabic and English, message me on WhatsApp. I answer in Arabic or English.',
        cta: 'Message me on WhatsApp',
        github: 'GitHub profile',
      },
      footer: {
        copy: '© 2026 Fahed Alhanawi. Baghdad, Iraq.',
        built: 'Designed and directed by Fahed Alhanawi, built with Claude Code. Bilingual with daad.',
        top: 'Back to the map',
      },
    },

    ar: {
      name: 'فهد الحناوي',
      meta: {
        title: 'فهد الحناوي، مصمّم مواقع في بغداد',
        description: 'يصمّم فهد الحناوي مواقع بالعربية والإنجليزية ويبنيها لأصحاب الأعمال في بغداد. في هذه الصفحة: عمله في تصميم المواقع، وعمله مع ArTourBagh (مشروع لجامعة بولونيا في بغداد)، والقيادة الطلابية، ومشاريع على GitHub.',
      },
      a11y: {
        skip: 'انتقال إلى المحتوى',
        skipMap: 'تجاوز الخريطة',
        newTab: '(يُفتح في تبويب جديد)',
      },
      nav: {
        label: 'أقسام الصفحة',
        work: 'العمل',
        research: 'البحث',
        leadership: 'القيادة',
        projects: 'المشاريع',
        contact: 'تواصل',
        whatsapp: 'واتساب',
      },
      lang: {
        label: 'اللغة',
      },
      hero: {
        lede: 'أصمّم مواقع بالعربية والإنجليزية وأبنيها لأصحاب الأعمال في بغداد.',
        sub: 'أعمل بمفردي مصمّماً ومطوّراً مستقلاً للمواقع، وأدرس في بغداد. وفي الخريطة بقيّة ما أعمل عليه: استبيان عن التراث، وقيادة طلابية، ومشاريع في الاقتصاد.',
        cta: 'راسلني على واتساب',
        secondary: 'المشاريع',
      },
      map: {
        title: 'خريطة ذهنية لأعمالي',
        keys: 'تنقّل بين عناصر الخريطة بمفاتيح الأسهم أو بمفتاح Tab، وافتح العنصر بمفتاح Enter.',
        hint: 'مرّر المؤشر على أي جزء من الخريطة لتقرأ عنه، أو تنقّل فيها بمفاتيح الأسهم.',
        hintTouch: 'المس أي جزء من الخريطة لتقرأ عنه.',
        plan: 'المخطّط مستوحى من بغداد المدوّرة: مركز واحد وأربعة أبواب.',
        here: 'في هذه الصفحة',
        go: 'الانتقال إلى هذا القسم',
        open: 'فتح الرابط',
        asList: 'عرض الخريطة على شكل قائمة',
        asMap: 'عرض القائمة على شكل خريطة',
        studio: {
          label: 'تصميم المواقع',
          note: 'مواقع بالعربية والإنجليزية لأصحاب الأعمال في بغداد. أدير عملي الخاص في تصميم المواقع.',
        },
        clinic: {
          label: 'موقع عيادة أسنان',
          note: 'موقع بالعربية والإنجليزية لعيادة أسنان في بغداد. الموقع منشور، وأتولّى العناية به.',
        },
        method: {
          label: 'طريقة العمل',
          note: 'أدرس العمل التجاري، وأضع خطّة الموقع وأكتب موجز البناء، ثم أبني بمساعدة Claude Code، ثم أختبر وأنشر بنفسي.',
        },
        economics: {
          label: 'الاقتصاد والبيانات',
          note: 'ورقة بحثية قيد الكتابة، ومشاريع شيفرتها على GitHub.',
        },
        paper: {
          label: 'ورقة صندوق النفط',
          note: 'هل ينبغي للعراق أن يدّخر جزءاً من عائدات نفطه في صندوق على غرار صندوق النرويج؟ ورقة بحثية قيد الكتابة.',
        },
        leadership: {
          label: 'القيادة الطلابية',
          note: 'ثلاث سنوات في رئاسة أقسام المنظمة الطلابية في مدرستي.',
        },
        outreach: {
          label: 'رئيس قسم التواصل، 2026–2027',
          note: 'منصبي الحالي في المنظمة الطلابية.',
        },
        sports: {
          label: 'رئيس قسم الرياضة، 2025–2026',
          note: 'نظّمت بطولات رياضية، منها بطولات كرة قدم.',
        },
        social: {
          label: 'رئيس قسم المسؤولية الاجتماعية، 2024–2025',
          note: 'أدرت حملات تبرّع، منها حملة العودة إلى المدارس وحملة إفطار رمضان.',
        },
        camp: {
          label: 'المخيّم القيادي الإقليمي',
          note: 'وقع عليّ الاختيار ثلاث سنوات متتالية لتمثيل مدرستي في مخيّم إقليمي للقيادة الطلابية.',
        },
        challenge: {
          label: 'تحدّي الاستثمار العراقي',
          note: 'مسابقة سوق أسهم افتراضية بين المدارس، اقترحتها لمدارس في بغداد وأربيل والسليمانية. ما زالت مقترحاً قيد التطوير.',
        },
        research: {
          label: 'البحث والتراث',
          note: 'عملي مع ArTourBagh، مشروع جامعة بولونيا عن الآثار والسياحة الثقافية في بغداد.',
        },
        ambassador: {
          label: 'سفير شاب للتراث',
          note: 'أول سفير شاب للتراث في مشروع ArTourBagh. يقود الرابط إلى موقع المشروع.',
        },
        survey: {
          label: 'استبيان التراث بين الطلاب',
          note: 'استبيان إحصائي صمّمته وقدت العمل عليه، يسأل الطلاب عن معنى التراث العراقي عندهم.',
        },
      },
      work: {
        title: 'موقع لعيادة أسنان في بغداد',
        p1: 'أدير عملي الخاص في تصميم المواقع في بغداد. صمّمت لعيادة أسنان فيها موقعاً بالعربية والإنجليزية وبنيته، من الخطّة الأولى إلى الموقع المنشور.',
        builtTitle: 'ما بنيته',
        built: 'موقع العيادة بالعربية والإنجليزية. فيه صفحات تعريفية للأطباء، وصفحات للخدمات، ومعرض صور، ونموذج لحجز المواعيد تصل طلباته إلى واتساب العيادة.',
        ruleTitle: 'قاعدة واحدة',
        rule: 'لا يعرض المعرض إلا مرضى العيادة أنفسهم. لا أستعمل صور «قبل وبعد» الجاهزة، وهذا مبدأ عندي.',
        afterTitle: 'بعد الإطلاق',
        after: 'أتولّى كذلك نطاق الموقع واستضافته وملف العيادة التجاري على Google.',
        demo: 'أبني نسخة تجريبية عاملة من الموقع قبل أن أعرضه على أي عمل تجاري.',
      },
      method: {
        title: 'طريقة العمل',
        intro: 'أذكر بوضوح كيف تُبنى هذه المواقع.',
        s1: { title: 'الدراسة', text: 'أدرس العمل التجاري أولاً.' },
        s2: { title: 'الخطّة والموجز', text: 'أضع خطّة الموقع وأكتب موجز البناء.' },
        s3: { title: 'البناء', text: 'أبني الموقع من ذلك الموجز بمساعدة Claude Code، أداة برمجة تعمل بالذكاء الاصطناعي. والنتيجة موقع ثابت: HTML وCSS وJavaScript.' },
        s4: { title: 'الاختبار والنشر', text: 'أختبر الموقع وأنشره بنفسي، وأستضيفه على Netlify.' },
        close: 'الدراسة والخطّة والموجز والاختبار من عملي، أما الشيفرة فتُكتب بمساعدة الذكاء الاصطناعي. أذكر ذلك هنا لأن من حقّ العميل والقارئ أن يعرفاه.',
      },
      research: {
        title: 'البحث والتراث',
        artTitle: 'ArTourBagh',
        art1: 'ArTourBagh مشروع لجامعة بولونيا عن الآثار والسياحة الثقافية في بغداد.',
        art2: 'أحمل فيه لقب أول سفير شاب للتراث، وصمّمت استبياناً إحصائياً بين الطلاب وقدت العمل عليه، يسألهم عن معنى التراث العراقي عندهم.',
        artLink: 'زيارة موقع المشروع',
        paperTitle: 'ورقة في الاقتصاد، قيد الكتابة',
        paper: 'أكتب ورقة بحثية عن سؤال واحد: هل ينبغي للعراق أن يدّخر جزءاً من عائدات نفطه في صندوق كما تفعل النرويج؟ ويطرح «محاكي صندوق النفط»، المذكور في قسم المشاريع، السؤال نفسه بصيغة «ماذا لو».',
      },
      leadership: {
        title: 'القيادة الطلابية',
        intro: 'تولّيت على مدى ثلاث سنوات رئاسة ثلاثة أقسام في المنظمة الطلابية في مدرستي.',
        y1: { year: '2024–2025', role: 'رئيس قسم المسؤولية الاجتماعية', text: 'أدرت حملات تبرّع، منها حملة العودة إلى المدارس وحملة إفطار رمضان.' },
        y2: { year: '2025–2026', role: 'رئيس قسم الرياضة', text: 'نظّمت بطولات رياضية، منها بطولات كرة قدم.' },
        y3: { year: '2026–2027', role: 'رئيس قسم التواصل', text: 'منصبي الحالي.' },
        campTitle: 'المخيّم القيادي الإقليمي',
        camp: 'وقع عليّ الاختيار ثلاث سنوات متتالية لتمثيل مدرستي في مخيّم إقليمي للقيادة الطلابية.',
        challengeTitle: 'تحدّي الاستثمار العراقي',
        status: 'مقترح قيد التطوير',
        challenge: 'اقترحت مسابقة سوق أسهم افتراضية بين مدارس في بغداد وأربيل والسليمانية. لم تُقَم المسابقة بعد. ومحرّك احتساب النقاط ولوحة الترتيب الخاصّان بها على GitHub.',
        challengeLink: 'الشيفرة على GitHub',
      },
      projects: {
        title: 'المشاريع',
        intro: 'شيفرة هذه المشاريع على GitHub. صمّمتها ووجّهت العمل عليها، وبنيتها بمساعدة Claude Code كما أبني المواقع.',
        code: 'الشيفرة',
        live: 'عرض حيّ',
      },
      contact: {
        title: 'البداية رسالة',
        text: 'إن احتاج عملك في بغداد موقعاً بالعربية والإنجليزية فراسلني على واتساب. أردّ بالعربية أو بالإنجليزية.',
        cta: 'راسلني على واتساب',
        github: 'حسابي على GitHub',
      },
      footer: {
        copy: '© 2026 فهد الحناوي. بغداد، العراق.',
        built: 'صمّمه ووجّه العمل عليه فهد الحناوي، وبُني بمساعدة Claude Code. تبديل اللغة فيه بمكتبة daad.',
        top: 'عودة إلى الخريطة',
      },
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
