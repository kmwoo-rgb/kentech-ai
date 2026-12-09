/**
 * KENTECH 에너지AI연구소 - 공통 레이아웃 컴포넌트
 *
 * 페이지에는 아래 플레이스홀더만 두면 된다. (fetch 를 쓰지 않아 file:// 로도 동작)
 *   <div id="site-header"></div>    떠 있는 헤더 + 드롭다운 메뉴 + 전체 메뉴(MENU 버튼)
 *   <div id="site-subhead"></div>   서브 페이지 상단 (제목 · 영문 제목 · 경로)
 *   <aside id="site-lnb"></aside>   서브 페이지 왼쪽 메뉴 (같은 분류의 페이지 목록)
 *   <div id="site-footer"></div>    푸터 + 맨 위로 버튼
 *
 * <body data-title="..." data-en="..." data-desc="..."> 로 제목을 직접 지정할 수 있다.
 * 상세 페이지(예: 공지 글)는 <body data-menu-file="notice.html"> 로 소속 메뉴를 지정한다.
 * 메뉴를 바꾸려면 아래 MENU 만 수정하면 모든 페이지에 반영된다.
 * ※ 개인 연락처(전화·이메일)는 싣지 않는다.
 */
(function () {
  const SITE = {
    university: 'KENTECH',
    name: '에너지AI연구소',
    nameEn: 'Institute for Energy AI',
    home: 'index.html',
    address: '(58330) 전라남도 나주시 켄텍길 21 한국에너지공과대학교(KENTECH)',
    year: 2026,
  };

  /* 실제 페이지가 없는 항목은 '#앵커'로 두면 공용 "작성중" 페이지(page.html)로 연결된다. */
  const MENU = [
    {
      label: '연구소소개', en: 'About',
      children: [
        { label: '소장 인사말', en: 'Greeting', href: '#greeting' },
        { label: '비전 및 목표', en: 'Vision', href: '#vision' },
        { label: '연혁', en: 'History', href: '#history' },
        { label: '오시는 길', en: 'Location', href: '#intro-map' },
      ],
    },
    {
      label: '구성원', en: 'People',
      children: [
        { label: '연구소장', en: 'Director', href: '#director' },
        { label: '참여교수', en: 'Faculty', href: '#faculty' },
        { label: '연구원·학생', en: 'Researchers', href: '#members' },
      ],
    },
    {
      label: '연구', en: 'Research',
      children: [
        { label: '연구분야', en: 'Research Areas', href: '#research-areas' },
        { label: '에너지AI 응용', en: 'Applications', href: '#applications' },
        { label: '연구과제', en: 'Projects', href: '#projects' },
        { label: '연구성과', en: 'Publications', href: '#publications' },
      ],
    },
    {
      label: '협력기관', en: 'Network',
      children: [
        { label: '에너지AX대학원', en: 'Energy AX Graduate School', href: '#network-ax' },
        { label: '전남광주지능화혁신연구센터', en: 'Regional AI Innovation Center', href: '#network-jnax' },
      ],
    },
    {
      label: '소식', en: 'News',
      children: [
        { label: '공지사항', en: 'Notice', href: '#notice' },
        { label: '언론보도', en: 'Press', href: '#press' },
        { label: '행사·세미나', en: 'Events', href: '#events' },
      ],
    },
  ];

  /* 주요 링크 (헤더 · 전체 메뉴 · 왼쪽 메뉴 · 푸터에 노출) */
  const FAMILY = [
    { label: '에너지AX대학원', short: 'AX대학원', tag: 'EDUCATION', url: 'https://ax.kentech.ac.kr' },
    { label: '전남광주지능화혁신연구센터', short: '지능화혁신연구센터', tag: 'INDUSTRY', url: 'https://jnax.kentech.ac.kr' },
    { label: '한국에너지공과대학교', short: 'KENTECH', tag: 'UNIVERSITY', url: 'https://www.kentech.ac.kr' },
  ];

  /** @type {Array<[string, string, boolean?]>} */
  const FOOTER_LINKS = [
    ['개인정보처리방침', '#privacy', true],
    ['이용약관', '#terms'],
    ['이메일무단수집거부', '#email-refusal'],
    ['사이트맵', '#sitemap'],
    ['오시는 길', '#intro-map'],
  ];

  /* ------------------------------------------------------------------ */
  /* '#앵커' → 실제 페이지 또는 "작성중" 페이지                           */
  /* ------------------------------------------------------------------ */
  const PENDING = {};
  const READY = [
    'greeting', 'vision', 'history', 'intro-map',
    'director', 'faculty',
    'research-areas', 'applications', 'projects', 'publications',
    'network-ax', 'network-jnax',
    'notice', 'press',
    'sitemap',
  ].reduce((o, id) => ((o[id] = `${id}.html`), o), {});
  const pendingHref = (href) => {
    if (href.charAt(0) !== '#') return href;
    const id = href.slice(1);
    return READY[id] || `page.html?id=${id}`;
  };
  MENU.forEach((m) =>
    m.children.forEach((c) => {
      const id = c.href.charAt(0) === '#' ? c.href.slice(1) : null;
      if (id && !READY[id]) PENDING[id] = { label: c.label, en: c.en, category: m.label };
      c.href = pendingHref(c.href);
    })
  );
  FOOTER_LINKS.forEach((l) => {
    if (l[1].charAt(0) !== '#') return;
    const id = l[1].slice(1);
    if (!PENDING[id] && !READY[id]) PENDING[id] = { label: l[0], category: '' };
    l[1] = pendingHref(l[1]);
  });
  const site = /** @type {any} */ (window);
  site.SITE = SITE;
  site.SITE_MENU = MENU;
  site.SITE_FOOTER_LINKS = FOOTER_LINKS.map(([label, href]) => ({ label, href }));
  site.SITE_PENDING = PENDING;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  const currentFile = (
    document.body.dataset.menuFile ||
    (location.pathname.split('/').pop() || SITE.home) + (location.search || '')
  ).toLowerCase();
  const menuHref = (item) => item.children[0].href;
  const isCurrent = (href) => href.toLowerCase() === currentFile;
  const activeMenu = MENU.find((m) => m.children.some((c) => isCurrent(c.href)));
  const activeSub = activeMenu && activeMenu.children.find((c) => isCurrent(c.href));
  const footerCurrent = site.SITE_FOOTER_LINKS.find((l) => isCurrent(l.href));
  const cls = (...names) => names.filter(Boolean).join(' ');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ext = 'target="_blank" rel="noopener noreferrer"';
  const mount = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.outerHTML = html;
  };

  const icon = {
    ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="8 7 17 7 17 16"></polyline></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
    close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>',
  };

  // 회전 심볼 (헤더 · 전체 메뉴 로고 자리). id 가 겹치지 않도록 호출마다 번호를 붙인다.
  let ringSeq = 0;
  const ring = () => {
    const id = `brandRing${++ringSeq}`;
    return `<span class="brand-ring" aria-hidden="true">
          <svg viewBox="0 0 120 120">
            <defs><path id="${id}" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"></path></defs>
            <text textLength="272" lengthAdjust="spacing"><textPath href="#${id}">ENERGY AI · KENTECH ·</textPath></text>
          </svg>
        </span>`;
  };

  const brand = (extra = '', withRing = false) => `
      <a href="${SITE.home}" class="${cls('brand', extra)}" aria-label="${SITE.university} ${SITE.name} 홈으로 이동">
        ${withRing ? ring() : '<img src="assets/images/kentech_symbol.svg" alt="" width="34" height="30">'}
        <span class="brand-text">
          <span class="brand-univ">${SITE.university}</span>
          <span class="brand-name">${SITE.name}</span>
        </span>
      </a>`;

  /* ------------------------------------------------------------------ */
  /* Header + 전체 메뉴                                                   */
  /* ------------------------------------------------------------------ */
  function renderHeader() {
    const nav = MENU.map(
      (m) => `
          <li class="${cls('gnb-item', m === activeMenu && 'active')}">
            <a href="${menuHref(m)}" class="gnb-link">${m.label}</a>
            <div class="gnb-sub"><ul aria-label="${m.label} 하위 메뉴">
              ${m.children
                .map((c) => `<li><a href="${c.href}" class="${cls(isCurrent(c.href) && 'active')}">${esc(c.label)}</a></li>`)
                .join('\n              ')}
            </ul></div>
          </li>`
    ).join('');

    const groups = MENU.map(
      (m, i) => `
          <div class="fs-group">
            <h2><small>0${i + 1}</small>${m.label}</h2>
            <ul>${m.children
              .map((c) => `<li><a href="${c.href}" class="${cls(isCurrent(c.href) && 'active')}">${esc(c.label)}</a></li>`)
              .join('')}</ul>
          </div>`
    ).join('');

    const family = FAMILY.map(
      (f) => `<a href="${f.url}" ${ext}><span><span>${f.tag}</span><strong>${f.label}</strong></span>${icon.ext}</a>`
    ).join('');

    mount(
      'site-header',
      `
  <a href="#main" class="skip-link">본문 바로가기</a>
  <header class="site-header" id="siteHeader">
    <div class="header-inner">
      ${brand('', true)}
      <nav class="gnb" aria-label="주 메뉴">
        <ul class="gnb-list">${nav}
        </ul>
      </nav>
      <div class="header-actions">
        ${FAMILY.slice(0, 2).map((f) => `<a href="${f.url}" class="family-pill" ${ext}>${f.short} ${icon.ext}</a>`).join('')}
        <button type="button" class="menu-btn" id="menuOpen" aria-controls="fsMenu" aria-expanded="false"><span>MENU</span><i aria-hidden="true"></i></button>
      </div>
    </div>
  </header>

  <div class="fs-menu" id="fsMenu" role="dialog" aria-modal="true" aria-label="전체 메뉴" aria-hidden="true">
    <div class="container">
      <div class="fs-head">
        ${brand('', true)}
        <button type="button" class="fs-close" id="menuClose">CLOSE ${icon.close}</button>
      </div>
      <div class="fs-body">
        <nav class="fs-nav" aria-label="전체 메뉴">${groups}
        </nav>
        <div class="fs-side">
          <h3>KEY LINKS</h3>
          <div class="fs-family">${family}</div>
          <p class="fs-addr">${SITE.address}</p>
        </div>
      </div>
    </div>
  </div>`
    );
  }

  /* ------------------------------------------------------------------ */
  /* Sub page head + 왼쪽 메뉴                                           */
  /* ------------------------------------------------------------------ */
  function renderSubhead() {
    if (!document.getElementById('site-subhead')) return;
    const ds = document.body.dataset;
    const pendingId = new URLSearchParams(location.search).get('id');
    const pendingInfo = currentFile.indexOf('page.html') === 0 ? PENDING[pendingId] : null;

    const title = ds.title || (activeSub && activeSub.label) || (footerCurrent && footerCurrent.label) || (pendingInfo && pendingInfo.label) || '작성중';
    const en = ds.en || (activeSub && activeSub.en) || (pendingInfo && pendingInfo.en) || 'Institute for Energy AI';
    document.title = `${title} | ${SITE.university} ${SITE.name}`;

    const crumbs = [`<a href="${SITE.home}">Home</a>`];
    if (activeMenu) crumbs.push(`<a href="${menuHref(activeMenu)}">${activeMenu.label}</a>`);
    crumbs.push(`<span aria-current="page">${esc(title)}</span>`);

    mount(
      'site-subhead',
      `
  <section class="subhead" aria-labelledby="pageTitle">
    <canvas class="flow-canvas" data-flow="sub" aria-hidden="true"></canvas>
    <div class="container subhead-inner">
      <div class="subhead-top">
        <p class="eyebrow light">${activeMenu ? activeMenu.en : 'Energy AI'}</p>
        <ol class="crumbs" aria-label="현재 위치">${crumbs.map((c) => `<li>${c}</li>`).join('')}</ol>
      </div>
      <h1 class="subhead-title" id="pageTitle">${esc(title)}<span class="subhead-en">${esc(en)}</span></h1>
      ${ds.desc ? `<p class="subhead-desc">${esc(ds.desc)}</p>` : ''}
    </div>
  </section>`
    );

    const lnbItems = (activeMenu ? activeMenu.children : MENU.map((m) => ({ label: m.label, href: menuHref(m) })))
      .map((c) => `<li><a href="${c.href}" class="${cls(isCurrent(c.href) && 'active')}"${isCurrent(c.href) ? ' aria-current="page"' : ''}>${esc(c.label)}</a></li>`)
      .join('');
    mount(
      'site-lnb',
      `
      <aside class="lnb" aria-label="${activeMenu ? activeMenu.label : '전체'} 메뉴">
        <div class="lnb-title"><small>${activeMenu ? activeMenu.en.toUpperCase() : 'MENU'}</small><strong>${activeMenu ? activeMenu.label : SITE.name}</strong></div>
        <ul class="lnb-list">${lnbItems}</ul>
        <div class="lnb-family">
          ${FAMILY.slice(0, 2).map((f) => `<a href="${f.url}" ${ext}><small>${f.tag}</small><strong>${f.label} ${icon.ext}</strong></a>`).join('')}
        </div>
      </aside>`
    );
  }

  /* ------------------------------------------------------------------ */
  /* Footer                                                              */
  /* ------------------------------------------------------------------ */
  function renderFooter() {
    const links = FOOTER_LINKS.map(([label, href, hl]) => `<a href="${href}" class="${cls(hl && 'highlight')}">${label}</a>`).join('');
    const sitemap = MENU.map(
      (m) => `<div><h3>${m.label}</h3>${m.children.map((c) => `<a href="${c.href}">${esc(c.label)}</a>`).join('')}</div>`
    ).join('');
    const family = FAMILY.map((f) => `<a href="${f.url}" ${ext}>${f.label} ${icon.ext}</a>`).join('');

    mount(
      'site-footer',
      `
  <footer class="site-footer on-dark">
    <div class="container">
      <div class="footer-cta">
        <h2>에너지의 내일을 <span class="serif">together,</span><br>함께 설계할 동료를 기다립니다</h2>
        <div class="btns">
          <a href="research-areas.html" class="btn btn-primary">연구분야 ${icon.arrow}</a>
          <a href="intro-map.html" class="btn btn-glass">오시는 길</a>
        </div>
      </div>
      <div class="footer-main">
        <div>
          ${brand('footer-brand')}
          <p class="footer-addr">${SITE.address}</p>
        </div>
        <nav class="footer-sitemap" aria-label="사이트맵">${sitemap}</nav>
        <div class="footer-family"><h3>KEY LINKS</h3>${family}</div>
      </div>
    </div>
    <span class="footer-word" aria-hidden="true">ENERGY&thinsp;AI</span>
    <div class="container">
      <div class="footer-bottom">
        <nav class="footer-links" aria-label="이용 안내">${links}</nav>
        <p class="footer-copy">© ${SITE.year} ${SITE.university} ${SITE.nameEn}. All rights reserved.</p>
      </div>
    </div>
  </footer>
  <button type="button" class="to-top" id="toTop" aria-label="맨 위로 가기">${icon.up}</button>`
    );
  }

  renderHeader();
  renderSubhead();
  renderFooter();

  // 본문의 '#앵커' 링크 중 대상이 없는 것은 실제 페이지 또는 "작성중" 페이지로 연결
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if ((PENDING[id] || READY[id]) && !document.getElementById(id)) a.setAttribute('href', pendingHref('#' + id));
  });
})();
