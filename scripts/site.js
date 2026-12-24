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

    // Hospitality walkthrough video (configurable URL; never fake)
    const videoWrap = $('#hospitality-video-slot');
    if (videoWrap) {
      const vUrl = (CFG.HOSPITALITY_VIDEO_URL || '').trim();
      const vSrc = isFile && vUrl.startsWith('/') ? vUrl.slice(1) : vUrl;
      if (vSrc) {
        videoWrap.innerHTML =
          `<div class="video-box">` +
          `<video controls preload="metadata" playsinline poster="${isFile ? 'assets/shots/dashboard.jpg' : '/assets/shots/dashboard.jpg'}">` +
          `<source src="${vSrc}" type="video/mp4">` +
          `Your browser does not support embedded video playback.` +
          `</video>` +
          `<div class="video-meta"><span>Vyastha Hospitality — Product Walkthrough</span><span>Actual product walkthrough video</span></div>` +
          `</div>`;
      } else {
        videoWrap.innerHTML =
          `<div class="video-box"><div class="video-fallback">` +
          `<p><strong>Hospitality walkthrough video</strong></p>` +
          `<p style="margin-top:6px;font-size:0.9rem">Set <code>HOSPITALITY_VIDEO_URL</code> in <code>CFG</code> to enable playback.</p>` +
          `</div></div>`;
      }
    }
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
      const prodPaths = ['/hospitality', '/hotel-management-software', '/restaurant-management-software', '/cafe-management-software', '/qr-ordering-software'];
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

  /* ---------- 5. Interactive Purchase-to-Stock Step Preview ---------- */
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
