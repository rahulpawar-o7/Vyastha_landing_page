/* ==========================================================================
   Vyastha Public Website — Interactive Client Logic & Routing
   Preserves existing CFG links, pricing, Ask Vyastha demo, and History routing.
   ========================================================================== */
(() => {
  'use strict';

  const CFG = window.VYASTHA_CFG || {};
  const BASE_URL = 'https://discover.vyastha.in';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const isFile = location.protocol === 'file:';

  /* ---------- 1. Bind CFG links, prices, and contact ---------- */
  function bindConfig() {
    $$('[data-c]').forEach((el) => {
      const key = el.dataset.c;
      const val = CFG[key];
      const isCta = /^(START_FREE|LOGIN)_URL$/.test(key);
      if (!val) {
        if (isCta) {
          el.setAttribute('href', '/pricing');
        } else {
          el.style.display = 'none';
        }
        return;
      }
      if (key === 'SUPPORT_EMAIL') {
        const subject = encodeURIComponent('Vyastha enquiry');
        if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
          el.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(val)}&su=${subject}`;
          el.target = '_blank';
          el.rel = 'noopener noreferrer';
        } else {
          el.href = `mailto:${val}?subject=${subject}`;
        }
      } else if (key === 'WHATSAPP_NUMBER') {
        const digits = String(val).replace(/\D/g, '');
        el.href = `https://wa.me/${digits}?text=${encodeURIComponent('Hi Vyastha, I would like to know more.')}`;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      } else {
        el.href = val;
        if (/^https?:/.test(val) && !isCta) {
          el.target = '_blank';
          el.rel = 'noopener noreferrer';
        }
      }
    });

    $$('[data-k]').forEach((el) => {
      const val = CFG[el.dataset.k];
      if (val !== undefined && val !== '') el.textContent = val;
    });

    // Save badge calculation for yearly pricing
    $$('[data-save-m]').forEach((el) => {
      const m = Number(CFG[el.dataset.saveM]);
      const y = Number(CFG[el.dataset.saveY]);
      const diff = m * 12 - y;
      if (diff > 0) el.textContent = `Save ₹${diff} vs 12 monthly payments`;
    });

    // Hospitality walkthrough video removed in favor of interactive SS1-style tabbed showcases below.
  }

  /* ---------- 2. Route Metadata & SEO ---------- */
  const ROUTES = {
    '/': [
      'Vyastha — Run Your Entire Business with One Smart Platform',
      'GST billing, POS, inventory, purchases, payments, team, Ask Vyastha AI and Vyastha Hospitality (Hotel, Restaurant & Cafe) in one connected platform.'
    ],
    '/hospitality': [
      'Vyastha Hospitality — Hotel, Restaurant & Cafe Management Software',
      'Manage hotel rooms, floors, tables, menus, AI menu scanner, QR ordering, restaurant POS, KOT/KDS, reservations, guest folios, housekeeping and reports in one platform.'
    ],
    '/vehicle': [
      'Vyastha Vehicle — Garage, Service Centre & Vehicle Dealer Software',
      'Manage vehicles by registration number, Service Bills (parts + labour), Service Estimates, Service Due alerts by KM or date, custom vehicle fields and analytics.'
    ],
    '/about': [
      'About Vyastha — Business Management for Indian Businesses',
      'Vyastha brings GST billing, inventory, payments, expenses, team management, AI insights and hospitality operations into one practical platform.'
    ],
    '/features': [
      'Features — Vyastha GST Billing, POS, Inventory, AI & Team Management',
      'Explore all verified Vyastha capabilities: GST invoices, quotations, POS billing, purchase invoice scanning, barcodes, Public Inventory QR, team payroll, Ask Vyastha AI and CA access.'
    ],
    '/pricing': [
      'Pricing — Vyastha Lite & Pro Plans',
      'Compare Vyastha Lite and Vyastha Pro monthly and annual plans, free trial periods, and included features.'
    ],
    '/founders': [
      'Founders — Shashank Deware & Rahul Pawar | Vyastha',
      'Meet Shashank Deware and Rahul Pawar, the co-founders building Vyastha.'
    ],
    '/security': [
      'Security & Privacy — Vyastha',
      'Learn how Vyastha protects business data with authentication, role-based permissions, owner-controlled access, tenant separation and separate CA access.'
    ],
    '/contact': [
      'Help & Contact — Vyastha',
      'Reach the Vyastha team by email or WhatsApp for support, onboarding or product questions.'
    ],
    '/business-billing-software': [
      'GST Business Billing Software for Indian Businesses | Vyastha',
      'Create GST-ready invoices, quotations, UPI QR PDFs, credit/debit notes and GSTR-1 / GSTR-3B outward preparation reports with Vyastha.'
    ],
    '/pos-billing-software': [
      'POS Billing Software with Barcode Scanning | Vyastha',
      'Fast counter-style POS billing connected to inventory, barcode generation, phone scanner and instant payment recording.'
    ],
    '/inventory-management': [
      'Inventory & Purchase Management Software | Vyastha',
      'Scan supplier purchase invoices into draft inventory, verify stock, monitor low stock, track batches and expiry, and share a Public Inventory QR.'
    ],
    '/hotel-management-software': [
      'Hotel Management Software — Rooms, Reservations & Guest Folio | Vyastha Hospitality',
      'Manage hotel rooms, floors, check-in/check-out, reservations, housekeeping, room QR ordering, room service and guest folio billing.'
    ],
    '/restaurant-management-software': [
      'Restaurant Management Software — POS, KOT, KDS & Table QR | Vyastha Hospitality',
      'Run dine-in table management, menu configuration, AI menu scanner, table QR ordering, KOT and kitchen display, and restaurant POS billing.'
    ],
    '/cafe-management-software': [
      'Cafe Management Software — Quick Counter POS & QR Ordering | Vyastha Hospitality',
      'Configure cafe menus, seating, QR ordering, fast counter billing, recipe tracking and kitchen prep in Vyastha Hospitality.'
    ],
    '/qr-ordering-software': [
      'Table & Room QR Ordering Software | Vyastha Hospitality',
      'Generate table QR and room QR codes so guests browse your live menu and place orders directly into your kitchen and POS workflow.'
    ]
  };

  const normPath = (p) => (p || '/').replace(/\/+$/, '') || '/';
  const currentPath = () => {
    if (isFile) return normPath((location.hash.slice(1).split('#')[0]) || '/');
    return normPath(location.pathname);
  };
  const setMeta = (sel, val) => {
    const el = $(sel);
    if (!el) return;
    el.setAttribute(sel.includes('link') ? 'href' : 'content', val);
  };

  let firstRender = true;
  function renderRoute(hash) {
    if (isFile) hash = '';
    let path = currentPath();
    if (!ROUTES[path]) path = '/';

    $$('.route-view').forEach((v) => {
      v.hidden = v.dataset.route !== path;
    });

    const cta = $('#global-cta');
    if (cta) cta.hidden = path === '/contact';

    const [title, desc] = ROUTES[path];
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[property="og:url"]', BASE_URL + path);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
    setMeta('link[rel="canonical"]', BASE_URL + path);

    $$('.nav-links > a').forEach((a) => {
      const target = isFile
        ? normPath((a.getAttribute('href') || '').replace(/^#/, ''))
        : normPath(new URL(a.href, location.href).pathname);
      if (target === path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    const dropBtn = $('.nav-drop-btn');
    if (dropBtn) {
      const prodPaths = ['/hospitality', '/vehicle', '/hotel-management-software', '/restaurant-management-software', '/cafe-management-software', '/qr-ordering-software'];
      if (prodPaths.includes(path)) dropBtn.setAttribute('aria-current', 'page');
      else dropBtn.removeAttribute('aria-current');
    }

    closeMenus();

    let anchor = null;
    if (hash) {
      try { anchor = $(hash); } catch (_) {}
    }
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });

    if (!firstRender && !anchor) {
      const main = $('#main');
      if (main) main.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  /* ---------- 3. Navigation, Mobile Menu & Products Dropdown ---------- */
  const nav = $('#site-nav');
  const navLinks = $('#nav-links');
  const burger = $('#burger-btn');
  const drop = $('#products-drop');
  const dropBtn = $('#products-drop-btn');

  function closeMenus() {
    if (navLinks) navLinks.classList.remove('open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (drop) drop.classList.remove('open');
    if (dropBtn) dropBtn.setAttribute('aria-expanded', 'false');
  }

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const open = !navLinks.classList.contains('open');
      navLinks.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
  }

  if (drop && dropBtn) {
    dropBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !drop.classList.contains('open');
      drop.classList.toggle('open', open);
      dropBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!drop.contains(e.target)) {
        drop.classList.remove('open');
        dropBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenus();
  });

  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    const rawHref = a.getAttribute('href') || '';
    if (rawHref.startsWith('#')) {
      const target = $(rawHref);
      if (target) {
        e.preventDefault();
        closeMenus();
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const p = normPath(url.pathname);
    if (!ROUTES[p]) return;
    e.preventDefault();
    if (p === currentPath() && !url.hash) {
      closeMenus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    try {
      history.pushState(null, '', p + url.hash);
    } catch (_) {
      location.hash = '#' + p;
      return;
    }
    renderRoute(url.hash);
  });

  window.addEventListener('popstate', () => {
    if (!isFile) renderRoute(location.hash);
  });
  window.addEventListener('hashchange', () => {
    if (isFile) renderRoute('');
  });

  if (isFile) {
    $$('a[href^="/"]').forEach((a) => {
      const q = normPath(a.getAttribute('href').split('#')[0]);
      if (ROUTES[q]) a.setAttribute('href', '#' + q);
    });
    $$('img[src^="/assets/"]').forEach((img) => {
      img.setAttribute('src', img.getAttribute('src').slice(1));
    });
  }

  /* ---------- 4. Real App Screenshot Showcase (No Duplicates) ---------- */
  const SHOTS = [
    { id: 'dashboard', label: 'Dashboard', file: 'dashboard.jpg', title: 'Business overview at a glance', desc: 'Monitor total invoiced, collections, outstanding balances and daily activity in one clean view.', points: ['Live sales & collections snapshot', 'Quick actions for invoices & quotations', 'Low-stock & follow-up alerts'] },
    { id: 'invoices', label: 'GST Invoices', file: 'invoices.jpg', title: 'Professional GST invoicing', desc: 'Create, filter and share GST-ready invoices with status tracking and UPI QR payment details.', points: ['Paid, unpaid, draft & partial status', 'PDF invoice generation', 'Credit & debit note support'] },
    { id: 'quotations', label: 'Quotations', file: 'quotations.jpg', title: 'Quotations that convert in one click', desc: 'Send clear price estimates with validity dates and convert approved quotations directly into invoices.', points: ['Valid-until tracking', 'One-click quotation to invoice', 'Consistent branding & tax setup'] },
    { id: 'inventory', label: 'Inventory', file: 'inventory.jpg', title: 'Inventory & stock visibility', desc: 'Track SKUs, stock value, low-stock thresholds and stock deductions automatically across billing.', points: ['Purchase invoice scanning into drafts', 'Barcode generation & phone scanner', 'Batch & expiry monitoring (Pro)'] },
    { id: 'payments', label: 'Payments', file: 'payments.jpg', title: 'Full & partial payment tracking', desc: 'Record UPI, cash, card or bank transfer payments with references and instant balance updates.', points: ['Full & partial payment ledger', 'Method & UTR reference history', 'Refund tracking support'] },
    { id: 'reminders', label: 'Reminders', file: 'reminders.jpg', title: 'Overdue payment follow-ups', desc: 'See pending and overdue bills in one place and nudge customers politely on WhatsApp.', points: ['Overdue ageing view', 'WhatsApp reminder workflow (Pro)', 'Clear remaining balances'] },
    { id: 'analytics', label: 'Analytics', file: 'analytics.jpg', title: 'Sales & payment insights', desc: 'Understand sales vs collections, top products and payment statuses without manual spreadsheets.', points: ['Sales vs collections trends', 'Top products by revenue', 'Payment status breakdown'] },
    { id: 'team', label: 'Team & Payroll', file: 'team.jpg', title: 'Role-based team management', desc: 'Manage staff attendance, advances, payroll and permissions — strictly Owner/Admin controlled.', points: ['Attendance & leave records', 'Advances & recovery tracking', 'Granular role-based access'] },
    { id: 'branding', label: 'Branding & Setup', file: 'branding.jpg', title: 'Company branding & settings', desc: 'Set your logo, signature, GSTIN, UPI ID and bank details once — applied across every document.', points: ['Custom invoice & quote templates', 'Bank & UPI details on PDFs', 'Show or hide modules per business'] }
  ];

  const shotTabs = $('#shot-tabs');
  const shotImg = $('#shot-img');
  const shotUrl = $('#shot-url');
  const shotTitle = $('#shot-title');
  const shotDesc = $('#shot-desc');
  const shotPoints = $('#shot-points');

  function selectShot(i) {
    const s = SHOTS[i];
    if (!s || !shotImg) return;
    const prefix = isFile ? 'assets/shots/' : '/assets/shots/';
    shotImg.src = prefix + s.file;
    shotImg.alt = `Vyastha ${s.label} screen (sample data)`;
    if (shotUrl) shotUrl.textContent = `Vyastha · ${s.label}`;
    if (shotTitle) shotTitle.textContent = s.title;
    if (shotDesc) shotDesc.textContent = s.desc;
    if (shotPoints) shotPoints.innerHTML = s.points.map((p) => `<li>${p}</li>`).join('');
    $$('.tab-btn', shotTabs).forEach((b, idx) => b.setAttribute('aria-selected', String(idx === i)));
  }

  if (shotTabs) {
    shotTabs.innerHTML = SHOTS.map(
      (s, i) => `<button type="button" role="tab" class="tab-btn" aria-selected="${i === 0}" data-i="${i}">${s.label}</button>`
    ).join('');
    shotTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-i]');
      if (btn) selectShot(Number(btn.dataset.i));
    });
    selectShot(0);
  }

  /* ---------- 4b. Hospitality & Vehicle Mode Tabbed Showcases (SS1-style) ---------- */
  const logoSrc = isFile ? 'assets/logo-icon.png' : '/assets/logo-icon.png';

  function mountModeShowcase(selector, modeLabel, sideItems, screens, ctaHref, ctaText) {
    $$(selector).forEach((host) => {
      host.innerHTML =
        `<div class="tabs" role="tablist" aria-label="${modeLabel} screens"></div>` +
        `<div class="demo-layout">` +
        `<div class="shot-frame">` +
        `<div class="shot-bar"><i></i><i></i><i></i><span class="ms-url"></span></div>` +
        `<div class="app-mock">` +
        `<aside class="app-side" aria-hidden="true">` +
        `<div class="app-side-brand"><img src="${logoSrc}" alt=""><div><b>Vyastha</b><small>${modeLabel}</small></div></div>` +
        sideItems.map((it) => `<div class="app-nav-item" data-nav="${it.k}"><span>${it.n}</span>${it.b ? `<i>${it.b}</i>` : ''}</div>`).join('') +
        `</aside>` +
        `<div class="app-main"></div>` +
        `</div>` +
        `<div class="shot-caption"><span>${modeLabel} interface preview</span><span>Illustrative sample data</span></div>` +
        `</div>` +
        `<div class="card demo-info">` +
        `<h3 class="ms-title"></h3>` +
        `<p class="ms-desc" style="font-size:0.94rem;margin:0"></p>` +
        `<ul class="check-list ms-points"></ul>` +
        (ctaHref ? `<a class="btn btn-primary btn-sm" href="${ctaHref}" style="margin-top:8px;align-self:flex-start">${ctaText}</a>` : '') +
        `</div>` +
        `</div>`;

      const tabsEl = $('.tabs', host);
      const urlEl = $('.ms-url', host);
      const mainEl = $('.app-main', host);
      const titleEl = $('.ms-title', host);
      const descEl = $('.ms-desc', host);
      const ptsEl = $('.ms-points', host);

      const draw = (idx) => {
        const sc = screens[idx];
        if (!sc) return;
        urlEl.textContent = `Vyastha · ${modeLabel} · ${sc.label}`;
        titleEl.textContent = sc.title;
        descEl.textContent = sc.desc;
        ptsEl.innerHTML = sc.points.map((p) => `<li>${p}</li>`).join('');
        $$('.app-nav-item', host).forEach((n) => n.classList.toggle('active', n.dataset.nav === sc.nav));
        $$('.tab-btn', tabsEl).forEach((b, j) => b.setAttribute('aria-selected', String(j === idx)));
        mainEl.innerHTML =
          `<div class="app-top"><div><h4>${sc.heading}</h4><p>${sc.sub}</p></div>${sc.cta ? `<span class="app-pill-cta">${sc.cta}</span>` : ''}</div>` +
          (sc.kpis ? `<div class="app-kpis">${sc.kpis.map((k) => `<div class="app-kpi ${k[2] || ''}"><small>${k[0]}</small><b>${k[1]}</b></div>`).join('')}</div>` : '') +
          `<div class="app-panel"><div class="app-panel-head"><span>${sc.panelTitle}</span><span>${sc.panelMeta || 'Sample data'}</span></div>` +
          sc.rows.map((r) => `<div class="app-row"><div><b>${r[0]}</b>${r[1] ? `<small>${r[1]}</small>` : ''}</div><div>${r[2] || ''}</div><div><span class="app-tag ${r[4] || 'b'}">${r[3]}</span></div></div>`).join('') +
          `</div>` +
          (sc.note ? `<div class="app-alert">${sc.note}</div>` : '');
      };

      tabsEl.innerHTML = screens.map((s, i) => `<button type="button" role="tab" class="tab-btn" aria-selected="${i === 0}" data-i="${i}">${s.label}</button>`).join('');
      tabsEl.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-i]');
        if (b) draw(Number(b.dataset.i));
      });
      draw(0);
    });
  }

  const HOSP_SIDE = [
    { k: 'setup', n: 'Setup & Rooms' },
    { k: 'menu', n: 'Menu & AI Scan' },
    { k: 'qr', n: 'QR Ordering', b: 'Live' },
    { k: 'kds', n: 'POS & KOT/KDS' },
    { k: 'folio', n: 'Guest Folios' },
    { k: 'hk', n: 'Housekeeping' },
    { k: 'rep', n: 'Reports' }
  ];
  const HOSP_SCREENS = [
    {
      label: 'Setup & Rooms', nav: 'setup',
      heading: 'Property & Room Configuration', sub: 'Hotel, Resort, Lodge, Restaurant, Cafe, Dhaba & Cloud Kitchen wizard.',
      cta: '+ Add Room / Floor',
      kpis: [['Property Type', 'Hotel + Dining'], ['Floors / Rooms', '3 Floors · 24'], ['Active Tables', '16 Tables', 'ok']],
      panelTitle: 'Floors & Rooms Snapshot', panelMeta: 'Live status',
      rows: [
        ['Room 101 · Deluxe', 'Floor 1 · ₹2,800 / night', 'Guest Stay', 'Occupied', 'b'],
        ['Room 102 · Standard', 'Floor 1 · ₹1,900 / night', 'Ready for check-in', 'Available', 'g'],
        ['Table T-04 · Indoor', '4-Seater · QR Active', 'Open Order #214', 'Dining', 'y'],
        ['Table T-08 · Garden', '6-Seater · QR Active', 'No active bill', 'Free', 'g']
      ],
      note: 'Choose your business type once during setup — Vyastha enables only the relevant modules (rooms, dining, kitchen).',
      title: 'Guided setup for every hospitality format',
      desc: 'Configure floors, rooms, tariffs, dining sections and GST/service-charge rules from one wizard.',
      points: ['Supports Hotel, Lodge, Resort, Guest House, Restaurant, Cafe, Dhaba & Cloud Kitchen', 'Separate room and table configuration panels', 'Module visibility adapts to your property']
    },
    {
      label: 'Menu & AI Scan', nav: 'menu',
      heading: 'Menu Management & AI Scanner', sub: 'Scan printed menus into draft categories and items before publishing.',
      cta: 'Scan Menu (AI)',
      kpis: [['Categories', '8 Active'], ['Menu Items', '74 Live'], ['Drafts Pending', '6 Review', 'warn']],
      panelTitle: 'Menu Items (Sample)', panelMeta: 'Dining & Room Service',
      rows: [
        ['Paneer Butter Masala', 'Main Course · Veg', '₹280', 'In Stock', 'g'],
        ['Cold Coffee', 'Beverages · Cafe', '₹140', 'In Stock', 'g'],
        ['Veg Club Sandwich', 'Quick Bites', '₹180', 'Draft', 'y'],
        ['Masala Chai Flask', 'Room Service', '₹120', 'In Stock', 'g']
      ],
      note: 'Scanned menu items save as drafts first so you review names, prices and taxes before publishing live.',
      title: 'Digitize your menu fast with AI Menu Scanner',
      desc: 'Organize dine-in, takeaway and room-service items with categories, taxes and recipe links.',
      points: ['Upload printed menu photos into draft items', 'Review prices, GST & availability before publishing', 'Links cleanly to Recipe & Inventory tracking']
    },
    {
      label: 'QR Ordering', nav: 'qr',
      heading: 'Table QR & Room QR Ordering', sub: 'Guests scan at the table or in-room to browse and order directly.',
      cta: 'Generate QR Pack',
      kpis: [['Table QRs', '16 Active', 'ok'], ['Room QRs', '24 Active', 'ok'], ['QR Orders Today', '38 Orders']],
      panelTitle: 'Incoming QR Orders', panelMeta: 'Auto-synced',
      rows: [
        ['Table T-04 · #QR-318', '2× Cold Coffee, 1× Sandwich', '₹460 · Table Bill', 'New Order', 'y'],
        ['Room 101 · #QR-319', '1× Masala Chai Flask', '₹120 · Room Service', 'Sent to KDS', 'b'],
        ['Table T-02 · #QR-315', '1× Thali, 2× Roti', '₹340 · Table Bill', 'Served', 'g']
      ],
      note: 'Table QR orders stay on Restaurant Table Billing unless explicitly transferred where eligible.',
      title: 'Contactless ordering tied to the exact table or room',
      desc: 'Generate unique QR codes per table and room with special instructions and order tracking.',
      points: ['Table QR and Room QR modes controlled separately', 'Orders flow straight into KOT & KDS', 'Reduces manual re-entry and waiter mistakes']
    },
    {
      label: 'POS & KOT/KDS', nav: 'kds',
      heading: 'Kitchen Display (KDS) & Restaurant POS', sub: 'Route KOTs to kitchen sections and settle dine-in bills smoothly.',
      cta: '+ New POS Order',
      kpis: [['KOTs Preparing', '5 Active', 'warn'], ['Ready to Serve', '3 Ready', 'ok'], ['Avg Prep Time', '14 min']],
      panelTitle: 'Kitchen Ticket Queue', panelMeta: 'Live KDS view',
      rows: [
        ['KOT-042 · Table T-04', '2× Cold Coffee · Bar', '4 min ago', 'Preparing', 'y'],
        ['KOT-041 · Room 101', '1× Masala Chai · Pantry', '2 min ago', 'Ready', 'g'],
        ['KOT-040 · Takeaway', '1× Paneer Tikka · Tandoor', '9 min ago', 'Preparing', 'y']
      ],
      note: 'Restaurant POS bills settle independently at the counter or table with full payment tracking.',
      title: 'Coordinated kitchen prep & fast restaurant POS',
      desc: 'Keep front-of-house and kitchen synchronized with structured KOT tickets and status updates.',
      points: ['Dedicated Restaurant POS page for dine-in & takeaway', 'Real-time KDS ticket queue (Preparing → Ready → Served)', 'Supports splits by kitchen section']
    },
    {
      label: 'Guest Folios', nav: 'folio',
      heading: 'Hotel Reservations & Guest Folio Ledger', sub: 'Append-only ledger with integer-paise balance accounting.',
      cta: 'Final Invoice',
      kpis: [['Total Charges', '₹9,220'], ['Advance / Paid', '₹5,000', 'ok'], ['Balance Due', '₹4,220', 'warn']],
      panelTitle: 'Folio · Room 101 (Sample Guest)', panelMeta: 'Distinct from Table Billing',
      rows: [
        ['Nightly Room Charge × 3', 'Deluxe Room · ₹2,800/night', '+₹8,400', 'Room Charge', 'b'],
        ['Room Service #QR-319', 'Transferred eligible order', '+₹120', 'Transferred', 'y'],
        ['Restaurant Dinner #184', 'Eligible guest order transfer', '+₹700', 'Transferred', 'y'],
        ['UPI Advance Payment', 'Receipt · TXN-9012', '−₹5,000', 'Paid', 'g']
      ],
      note: 'Restaurant table billing and hotel guest folio billing are distinct. Only eligible room-service or restaurant orders are transferred via the supported workflow.',
      title: 'Accurate hotel billing & checkout settlement',
      desc: 'Track reservations, check-in/check-out, room charges, advances, refunds and final invoices in one append-only folio.',
      points: ['Single posting guard prevents duplicate order transfers', 'Integer-paise balance math for exact totals & refunds', 'Final folio invoice PDF on check-out']
    },
    {
      label: 'Housekeeping', nav: 'hk',
      heading: 'Housekeeping, Maintenance & Requests', sub: 'Keep rooms clean, issues tracked and staff assigned.',
      cta: '+ Assign Task',
      kpis: [['Clean & Ready', '18 Rooms', 'ok'], ['Needs Cleaning', '4 Rooms', 'warn'], ['Maintenance', '2 Open', 'bad']],
      panelTitle: 'Room & Service Tasks', panelMeta: 'Staff view',
      rows: [
        ['Room 204 · Checkout Clean', 'Assigned to Staff A', 'Priority High', 'Pending', 'y'],
        ['Room 101 · Extra Towels', 'Guest Service Request', 'In Progress', 'Active', 'b'],
        ['Room 302 · AC Check', 'Maintenance Ticket', 'Open Issue', 'Open', 'r']
      ],
      title: 'Smooth housekeeping & guest service requests',
      desc: 'Assign cleaning tasks, monitor maintenance tickets and respond to guest requests tied to each room.',
      points: ['Dedicated Housekeeping & Maintenance screens', 'Guest service requests linked to room context', 'Staff "My Tasks" view for clean daily execution']
    }
  ];

  const VEH_SIDE = [
    { k: 'setup', n: 'Vehicle Setup' },
    { k: 'bill', n: 'Service Bills' },
    { k: 'est', n: 'Service Estimates' },
    { k: 'due', n: 'Service Due', b: '3 Due' },
    { k: 'mast', n: 'Vehicles Master' },
    { k: 'ana', n: 'Vehicle Analytics' }
  ];
  const VEH_SCREENS = [
    {
      label: 'Service Bills', nav: 'bill',
      heading: 'Service Vehicle Bill Builder', sub: 'Parts and labour tracked separately on the same GST-ready bill.',
      cta: '+ New Service Bill',
      kpis: [['Parts Total', '₹2,650'], ['Labour / Work', '₹950'], ['Bill Total', '₹3,600', 'ok']],
      panelTitle: 'Service Bill · SB-0108 (MH12 AB 4821)', panelMeta: 'Odometer: 24,500 KM',
      rows: [
        ['Engine Oil 1L (Part)', 'Qty 2 · Stock auto-deducted', '₹1,100', 'Part', 'b'],
        ['Brake Pad Set (Part)', 'Qty 1 · OEM SKU', '₹1,550', 'Part', 'b'],
        ['General Service & Labour', 'Oil change + inspection', '₹950', 'Labour', 'g']
      ],
      note: 'Saved inside the core invoices collection with invoice_type = "service", so Payments, Reminders, Analytics and Dashboard stay connected.',
      title: 'Separate parts and labour in every service bill',
      desc: 'Build complete garage & workshop bills with registration number, odometer KM, spare parts and labour charges.',
      points: ['Parts go into line_items so Analytics tracks real parts', 'Labour / work done tracked in labour_items', 'Connects directly to Payments, PDFs & Reminders']
    },
    {
      label: 'Service Estimates', nav: 'est',
      heading: 'Service Estimates (Quotations)', sub: 'Share repair & service estimates before touching stock or payment.',
      cta: '+ New Estimate',
      kpis: [['Open Estimates', '7 Active'], ['Approved', '4 Ready', 'ok'], ['Converted', '12 This Mo']],
      panelTitle: 'Recent Estimates (EST Prefix)', panelMeta: 'Sample data',
      rows: [
        ['EST-0044 · MP09 CD 1102', 'Clutch plate + labour estimate', '₹4,850', 'Sent', 'b'],
        ['EST-0043 · MH12 AB 4821', 'Periodic 24K service', '₹3,600', 'Converted ✓', 'g'],
        ['EST-0041 · RJ14 XY 9980', 'Denting & painting job', '₹7,200', 'Pending', 'y']
      ],
      note: 'Estimates do not deduct stock or require KM-in. Convert any approved estimate directly into a pre-filled Service Bill.',
      title: 'Quote jobs cleanly with Service Estimates',
      desc: 'Send transparent parts + labour estimates first, then convert approved jobs into Service Bills in one click.',
      points: ['Uses dedicated EST numbering & quotation flow', 'Zero stock movement until converted & billed', 'Auto-marks estimate as converted when billed']
    },
    {
      label: 'Service Due', nav: 'due',
      heading: 'Service Due Tracking (Date & KM)', sub: 'Worked out automatically from each vehicle’s latest service bill.',
      cta: 'Send Reminder',
      kpis: [['Overdue', '3 Vehicles', 'bad'], ['Due Soon', '6 Vehicles', 'warn'], ['Serviced This Mo', '28 Done', 'ok']],
      panelTitle: 'Upcoming & Overdue Vehicles', panelMeta: 'Read-only tracker',
      rows: [
        ['MH12 AB 4821 · Swift', 'Due at 25,000 KM (Curr: 24,500)', '500 KM left', 'Due Soon', 'y'],
        ['MP09 CD 1102 · Activa', 'Due Date: 12 Dec 2026', 'Past due', 'Overdue', 'r'],
        ['DL03 EF 7721 · Creta', 'Due at 40,000 KM or Mar 2027', 'On track', 'Scheduled', 'g']
      ],
      note: 'When a vehicle is serviced again, its latest bill updates the highest KM and clears it from the due list automatically.',
      title: 'Never miss repeat service business',
      desc: 'Automatically identify vehicles due or overdue by next service date or odometer KM.',
      points: ['Reads from each vehicle’s latest service bill', 'Supports both Date-based and KM-based reminders', 'Separate from general payment Reminders screen']
    },
    {
      label: 'Vehicles Master', nav: 'mast',
      heading: 'Self-Filling Vehicles Master', sub: 'One record per registration number per business.',
      cta: 'Search Reg No.',
      kpis: [['Total Vehicles', '142 Saved'], ['Auto-Updated', '100%', 'ok'], ['Custom Fields', 'Enabled']],
      panelTitle: 'Vehicle Directory (Sample)', panelMeta: 'Auto-populated',
      rows: [
        ['MH12 AB 4821', 'Maruti Swift · Petrol · Owner A', '24,500 KM', '3 Bills', 'b'],
        ['MP09 CD 1102', 'Honda Activa · Owner B', '18,200 KM', '5 Bills', 'b'],
        ['GJ01 EV 2094', 'Tata Nexon EV · Electric', '11,400 KM', '2 Bills', 'g']
      ],
      note: 'Type a registration number on any new Service Bill or Vehicle Invoice to auto-fill customer and vehicle details.',
      title: 'Every vehicle history in one lookup',
      desc: 'Automatically builds a vehicle profile on every saved Vehicle Invoice or Service Bill.',
      points: ['Supports Petrol, Diesel, CNG, Hybrid & EV powertrain info', 'Custom vehicle fields editor built in', 'Instant auto-fill saves counter billing time']
    },
    {
      label: 'Vehicle Analytics', nav: 'ana',
      heading: 'Vehicle & Workshop Analytics', sub: 'See parts vs labour revenue, repeat vehicles and top spare parts.',
      cta: 'Export Report',
      kpis: [['Service Revenue', '₹1,48,500', 'ok'], ['Parts Share', '68%'], ['Labour Share', '32%']],
      panelTitle: 'Top Spare Parts & Jobs', panelMeta: 'Sample period',
      rows: [
        ['Engine Oil 1L', '42 units billed', '₹23,100', 'Top Part', 'g'],
        ['Brake Pad Set', '18 sets billed', '₹27,900', 'High Rev', 'b'],
        ['General Service Labour', '36 jobs completed', '₹34,200', 'Labour', 'y']
      ],
      title: 'Clear insight into parts vs labour performance',
      desc: 'Understand workshop income, spare-parts movement and GST split without messy spreadsheets.',
      points: ['Dedicated Vehicle Analytics view', 'Parts and labour revenue clearly separated', 'Seamless GST split calculation for vehicle billing']
    }
  ];

  mountModeShowcase('#hosp-showcase-home', 'Hospitality', HOSP_SIDE, HOSP_SCREENS, '/hospitality', 'Explore Vyastha Hospitality →');
  mountModeShowcase('#hosp-showcase-page', 'Hospitality', HOSP_SIDE, HOSP_SCREENS, '', '');
  mountModeShowcase('#veh-showcase-home', 'Vehicle Mode', VEH_SIDE, VEH_SCREENS, '/vehicle', 'Explore Vyastha Vehicle →');
  mountModeShowcase('#veh-showcase-page', 'Vehicle Mode', VEH_SIDE, VEH_SCREENS, '', '');
  const purchaseSteps = [
    ['Upload', 'Upload a photo or PDF of your supplier purchase invoice.'],
    ['Analyse', 'Vyastha extracts supplier, GSTIN, invoice number, date, line items and GST total.'],
    ['Review', 'Edit any detail and save as an unverified draft. Active stock is not changed yet.'],
    ['Barcode', 'Optionally generate printable barcode labels for products.'],
    ['Verify', 'Verify selected drafts in Draft Inventory to move them into active stock.']
  ];
  const pTabs = $('#purchase-steps');
  const pText = $('#purchase-step-text');
  if (pTabs && pText) {
    pTabs.innerHTML = purchaseSteps.map(
      (s, i) => `<button type="button" class="tab-btn" aria-pressed="${i === 0}" data-i="${i}">${i + 1}. ${s[0]}</button>`
    ).join('');
    pTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-i]');
      if (!btn) return;
      const idx = Number(btn.dataset.i);
      pText.textContent = purchaseSteps[idx][1];
      $$('button', pTabs).forEach((b, j) => b.setAttribute('aria-pressed', String(j === idx)));
    });
  }

  /* ---------- 6. Interactive Team Permission Toggles ---------- */
  const permBox = $('#perm-toggles');
  if (permBox) {
    const perms = [
      ['View Customers', true],
      ['Create Invoice', true],
      ['Create Quotation', true],
      ['View Inventory', true],
      ['Delete Invoice', false],
      ['Change Selling Price', false],
      ['View Profit & Payroll', false],
      ['Manage Team & Roles', false]
    ];
    permBox.innerHTML = perms.map(([label, on]) =>
      `<div class="toggle-row" role="switch" tabindex="0" aria-checked="${on}"><span>${label}</span><span class="switch" aria-hidden="true"></span></div>`
    ).join('');
    const flip = (row) => row.setAttribute('aria-checked', String(row.getAttribute('aria-checked') !== 'true'));
    permBox.addEventListener('click', (e) => {
      const row = e.target.closest('.toggle-row');
      if (row) flip(row);
    });
    permBox.addEventListener('keydown', (e) => {
      const row = e.target.closest('.toggle-row');
      if (row && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        flip(row);
      }
    });
  }

  /* ---------- 7. Business Categories & Setup Switcher ---------- */
  const ALL_MODS = [
    ['invoices', 'Invoices'], ['quotations', 'Quotations'], ['pos', 'POS'],
    ['drafts', 'Drafts'], ['payments', 'Payments'], ['reminders', 'Reminders'],
    ['inventory', 'Inventory'], ['purchases', 'Purchases'], ['customers', 'Customers'],
    ['expenses', 'Expenses'], ['analytics', 'Analytics'], ['team', 'Team & Staff']
  ];
  const BIZ_TYPES = [
    { n: 'Retail Shop', d: 'Fast POS counter billing with inventory, barcodes and purchases.', off: ['quotations', 'drafts', 'reminders'], note: 'Stock tracking stays on.' },
    { n: 'Medical Store', d: 'POS billing with stock, batch and expiry monitoring.', off: ['quotations', 'drafts', 'reminders'], note: 'Batch and expiry tracking stay on.' },
    { n: 'Trader / Wholesaler', d: 'Full billing, quotations, inventory, purchases and payment tracking.', off: [], note: 'All core modules enabled.' },
    { n: 'Manufacturer', d: 'Invoices, quotations, inventory and purchases without counter POS.', off: ['pos'], note: 'Stock tracking stays on.' },
    { n: 'Service Business', d: 'Invoices, quotations and payments without POS or stock counts.', off: ['pos', 'inventory'], note: 'Stock tracking is tucked away.' },
    { n: 'Garage / Vehicle Dealer', d: 'Optional Vehicle Vyastha mode for service bills, estimates and Service Due.', off: ['pos'], note: 'Adds vehicle fields and service estimates.' },
    { n: 'Hotel & Restaurant', d: 'Dedicated Vyastha Hospitality module for rooms, tables, menus, QR ordering, KOT/KDS and billing.', off: ['drafts', 'reminders'], note: 'Supports Hotel, Resort, Lodge, Guest House, Restaurant, Cafe, Dhaba and Cloud Kitchen setups.' }
  ];

  const bizBox = $('#biz-switcher');
  if (bizBox) {
    const drawBiz = (idx) => {
      const b = BIZ_TYPES[idx];
      bizBox.innerHTML =
        `<div class="tabs" role="tablist" aria-label="Business configuration">${BIZ_TYPES.map((x, j) => `<button type="button" role="tab" class="tab-btn" aria-selected="${j === idx}" data-i="${j}">${x.n}</button>`).join('')}</div>` +
        `<div class="biz-panel" role="tabpanel">` +
        `<h3>${b.n}</h3><p style="color:var(--mut);margin-top:4px">${b.d}</p>` +
        `<div class="biz-cols">` +
        `<div><h4>Shown in menu</h4><div class="chip-grid">${ALL_MODS.filter((m) => !b.off.includes(m[0])).map((m) => `<span class="chip">${m[1]}</span>`).join('')}</div></div>` +
        `<div><h4>Hidden (editable anytime)</h4><div class="chip-grid">${b.off.length ? ALL_MODS.filter((m) => b.off.includes(m[0])).map((m) => `<span class="chip muted">${m[1]}</span>`).join('') : '<span style="color:var(--mut);font-size:0.9rem">Nothing is hidden.</span>'}</div></div>` +
        `</div>` +
        `<p style="margin-top:12px;font-size:0.86rem;color:var(--mut)">${b.note} Hidden modules stay hidden for staff too, and nothing is deleted.</p>` +
        `</div>`;
      bizBox.querySelectorAll('button[data-i]').forEach((btn) => {
        btn.addEventListener('click', () => drawBiz(Number(btn.dataset.i)));
      });
    };
    drawBiz(0);
  }

  /* ---------- 8. Pricing Monthly / Annual Toggle ---------- */
  $$('[data-billing-toggle]').forEach((wrap) => {
    const btns = $$('button[data-cycle]', wrap);
    const scope = wrap.closest('section') || document;
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cycle = btn.dataset.cycle;
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        $$('[data-price-mode]', scope).forEach((el) => {
          el.hidden = el.dataset.priceMode !== cycle;
        });
      });
    });
  });

  /* ---------- 9. Ask Vyastha Multilingual Demo (Sample Data Only) ---------- */
  const AQ = [
    { h: ['Aaj ki total sales kitni hai?', 'Sample data: Aaj ki total sales ₹18,450 hai — 7 invoices se.'], hi: ['आज की कुल बिक्री कितनी है?', 'सैंपल डेटा: आज की कुल बिक्री ₹18,450 है — 7 इनवॉइस से।'], en: ["What are today's total sales?", "Sample data: Today's total sales are ₹18,450 across 7 invoices."], mr: ['आजची एकूण विक्री किती आहे?', 'सॅम्पल डेटा: आजची एकूण विक्री ₹18,450 आहे — 7 इनव्हॉइसमधून.'], sd: ['अज जी कुल विक्री केतिरी आहे?', 'सैंपल डेटा: अज जी कुल विक्री ₹18,450 आहे — 7 इनवॉइस मां।'] },
    { h: ['Kin customers ke payments pending hain?', 'Sample data: 3 customers ke ₹34,200 pending hain: Sharma Traders, Verma Stores aur Gupta & Sons.'], hi: ['किन ग्राहकों के पेमेंट बाकी हैं?', 'सैंपल डेटा: 3 ग्राहकों के ₹34,200 बाकी हैं: Sharma Traders, Verma Stores और Gupta & Sons।'], en: ['Which customers have pending payments?', 'Sample data: 3 customers have ₹34,200 pending: Sharma Traders, Verma Stores and Gupta & Sons.'], mr: ['कोणत्या ग्राहकांचे पेमेंट बाकी आहेत?', 'सॅम्पल डेटा: 3 ग्राहकांचे ₹34,200 बाकी आहेत: Sharma Traders, Verma Stores आणि Gupta & Sons।'], sd: ['कहिड़े ग्राहकनि जी पेमेंट बाकी आहे?', 'सैंपल डेटा: 3 ग्राहकनि जा ₹34,200 बाकी आहिनि: Sharma Traders, Verma Stores ऐं Gupta & Sons।'] },
    { h: ['Kaunsa product kam ho raha hai?', 'Sample data: Sugar 50kg ka stock kam hai — sirf 12% bacha hai.'], hi: ['कौन सा प्रोडक्ट कम हो रहा है?', 'सैंपल डेटा: Sugar 50kg का स्टॉक कम है — सिर्फ़ 12% बचा है।'], en: ['Which product is running low?', 'Sample data: Sugar 50kg is running low — only 12% remaining.'], mr: ['कोणते प्रोडक्ट कमी होत आहे?', 'सॅम्पल डेटा: Sugar 50kg चा साठा कमी आहे — फक्त 12% उरला आहे.'], sd: ['कहिड़ो प्रोडक्ट घटु थी रहियो आहे?', 'सैंपल डेटा: Sugar 50kg जो स्टॉक घटु आहे — फ़क़त 12% बचियो आहे।'] },
    { h: ['Mere top-selling products kaun se hain?', 'Sample data: Top sellers: Rice 25kg, Oil 15L aur Sugar 50kg.'], hi: ['मेरे सबसे ज़्यादा बिकने वाले प्रोडक्ट कौन से हैं?', 'सैंपल डेटा: सबसे ज़्यादा बिकने वाले: Rice 25kg, Oil 15L और Sugar 50kg।'], en: ['Which are my top-selling products?', 'Sample data: Top sellers are Rice 25kg, Oil 15L and Sugar 50kg.'], mr: ['माझे सर्वाधिक विकले जाणारे प्रोडक्ट कोणते?', 'सॅम्पल डेटा: सर्वाधिक विकले जाणारे: Rice 25kg, Oil 15L आणि Sugar 50kg।'], sd: ['मुंहिंजा सभ खां वधीक विकिणंदड़ प्रोडक्ट कहिड़ा आहिनि?', 'सैंपल डेटा: सभ खां वधीक विकिणंदड़: Rice 25kg, Oil 15L ऐं Sugar 50kg।'] }
  ];
  const KEYS = [/sale|bikri|बिक्री|विक्री|सेल|total/i, /pending|baaki|overdue|बाकी|पेंडिंग|ओवरड्यू/i, /stock|kam|low|स्टॉक|कम|साठा|घटु/i, /top|sabse|best|ज्यादा|ज़्यादा|सर्वाधिक|वधीक/i];
  const LANGS = {
    en: { n: 'English', r: 'en-IN', s: 'en-IN', p: 'Ask a sample question...', g: 'Hello! I am the Ask Vyastha demo. All answers below use illustrative sample data only.', f: 'This interactive demo answers the sample questions listed above. Inside your account, Ask Vyastha uses your own business data.' },
    hi: { n: 'हिंदी', r: 'hi-IN', s: 'hi-IN', p: 'सैंपल सवाल पूछें...', g: 'नमस्ते! यह Ask Vyastha डेमो है। यहाँ दिए सभी जवाब केवल सैंपल डेटा पर आधारित हैं।', f: 'यह डेमो केवल ऊपर दिए सैंपल सवालों का जवाब देता है। आपके अकाउंट में यह आपके असली डेटा पर काम करता है।' },
    h: { n: 'Hinglish', r: 'hi-IN', s: 'en-IN', p: 'Sample sawaal poochhein...', g: 'Namaste! Yeh Ask Vyastha demo hai. Neeche sabhi jawab sirf sample data use karte hain.', f: 'Yeh demo sirf upar diye sample sawaalon ka jawab deta hai. App mein yeh aapke real business data par kaam karta hai.' },
    mr: { n: 'मराठी', r: 'mr-IN', s: 'mr-IN', p: 'सॅम्पल प्रश्न विचारा...', g: 'नमस्कार! हा Ask Vyastha डेमो आहे. खालील सर्व उत्तरे फक्त सॅम्पल डेटावर आधारित आहेत.', f: 'हा डेमो फक्त वरील सॅम्पल प्रश्नांची उत्तरे देतो. ॲपमध्ये तो तुमच्या खऱ्या डेटावर काम करतो.' },
    sd: { n: 'सिन्धी', r: 'hi-IN', s: 'hi-IN', p: 'सैंपल सवाल पुछो...', g: 'नमस्ते! ही Ask Vyastha डेमो आहे। हेठ दियल सभ जवाब फ़क़त सैंपल डेटा ते आहिनि।', f: 'ही डेमो फ़क़त सैंपल सवालनि जो जवाब देई थो। ऐप में ही तव्हांजे असली डेटा ते कम करे थो।' }
  };

  const aiMsgs = $('#ai-msgs');
  const aiLangs = $('#ai-langs');
  const aiInput = $('#ai-input');
  const aiSend = $('#ai-send');
  const aiMic = $('#ai-mic');
  const aiSpk = $('#ai-spk');

  if (aiMsgs && aiLangs) {
    let lang = 'en';
    let speakOn = false;
    const SS = window.speechSynthesis;

    const addMsg = (text, cls = '') => {
      const div = document.createElement('div');
      div.className = `ai-bubble ${cls}`.trim();
      div.textContent = text;
      aiMsgs.appendChild(div);
      aiMsgs.scrollTop = aiMsgs.scrollHeight;
    };

    const say = (text) => {
      if (!speakOn || !SS) return;
      SS.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANGS[lang].s;
      SS.speak(u);
    };

    const ask = (qText, idx) => {
      addMsg(qText, 'user');
      if (idx == null) idx = KEYS.findIndex((re) => re.test(qText));
      const answer = idx >= 0 && AQ[idx] ? AQ[idx][lang][1] : LANGS[lang].f;
      setTimeout(() => {
        addMsg(answer);
        say(answer);
      }, 320);
    };

    const renderAI = () => {
      const L = LANGS[lang];
      aiMsgs.innerHTML = '';
      addMsg(L.g);
      const wrap = document.createElement('div');
      wrap.className = 'ai-prompts';
      wrap.innerHTML = `<h5>Try a sample question</h5>` + AQ.map((q, i) => `<button type="button" data-i="${i}">${q[lang][0]}</button>`).join('');
      aiMsgs.appendChild(wrap);
      if (aiInput) aiInput.placeholder = L.p;
      $$('button', aiLangs).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
    };

    aiLangs.innerHTML = Object.keys(LANGS).map((k) => `<button type="button" data-l="${k}">${LANGS[k].n}</button>`).join('');
    aiLangs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-l]');
      if (!btn) return;
      lang = btn.dataset.l;
      renderAI();
    });
    aiMsgs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-i]');
      if (btn) ask(btn.textContent, Number(btn.dataset.i));
    });

    const sendInput = () => {
      const val = (aiInput && aiInput.value.trim()) || '';
      if (!val) return;
      aiInput.value = '';
      ask(val);
    };
    if (aiSend) aiSend.addEventListener('click', sendInput);
    if (aiInput) aiInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendInput(); });
    if (aiSpk) {
      aiSpk.addEventListener('click', () => {
        speakOn = !speakOn;
        aiSpk.textContent = speakOn ? '🔊' : '🔇';
        aiSpk.setAttribute('aria-label', speakOn ? 'Turn voice reply off' : 'Turn voice reply on');
        if (!speakOn && SS) SS.cancel();
      });
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (aiMic) {
      aiMic.addEventListener('click', () => {
        if (!SR) {
          addMsg('Voice input is not supported in this browser. Please type your question or try Chrome/Edge.');
          return;
        }
        const rec = new SR();
        rec.lang = LANGS[lang].r;
        rec.onstart = () => aiMic.classList.add('on');
        rec.onend = () => aiMic.classList.remove('on');
        rec.onresult = (ev) => ask(ev.results[0][0].transcript);
        rec.onerror = () => addMsg('Please allow microphone access and try again.');
        rec.start();
      });
    }
    renderAI();
  }

  /* ---------- Init ---------- */
  bindConfig();
  renderRoute(location.hash);
})();
