/* بصمة خير — app shell */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var THEMES = [
    { id: 'light',    name: 'فاتح',        note: 'أبيض وأخضر',    swatch: 'linear-gradient(135deg,#fbf8f1 50%,#0e7a43 50%)' },
    { id: 'darkgreen',name: 'أخضر غامق',   note: 'غامق ومريح',     swatch: 'linear-gradient(135deg,#0a3323 50%,#3fbf7f 50%)' },
    { id: 'charcoal', name: 'فحمي',        note: 'رمادي غامق',     swatch: 'linear-gradient(135deg,#151816 50%,#57c98c 50%)' },
    { id: 'sand',     name: 'رملي ذهبي',   note: 'بيج وذهبي',      swatch: 'linear-gradient(135deg,#fdf8ee 50%,#b0873a 50%)' }
  ];

  /* ---------- helpers ---------- */
  function ico(name, cls) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + (ICONS[name] || '') + '</svg>';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function gregDate(d) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  function hijriDate(d) {
    try {
      var s = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
      return s.replace(/\s*هـ\s*$/, '') + ' هـ';
    } catch (e) { return ''; }
  }

  /* ---------- theme ---------- */
  function currentTheme() {
    try { return localStorage.getItem('bx-theme') || 'light'; } catch (e) { return 'light'; }
  }
  function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', id === 'light' || id === 'sand' ? '#0a4d30' : '#07271a');
    try { localStorage.setItem('bx-theme', id); } catch (e) {}
  }

  /* ---------- countdown ---------- */
  var tick = null;
  function startCountdown() {
    var box = document.getElementById('bxCount');
    if (!box) { if (tick) { clearInterval(tick); tick = null; } return; }
    var target = new Date(SITE.hero.target).getTime();
    function render() {
      var d = target - Date.now();
      if (d < 0) d = 0;
      var days = Math.floor(d / 86400000);
      var h = Math.floor(d / 3600000) % 24;
      var m = Math.floor(d / 60000) % 60;
      var s = Math.floor(d / 1000) % 60;
      var groups = [[pad(days), 'يوم'], [pad(h), 'ساعة'], [pad(m), 'دقيقة'], [pad(s), 'ثانية']];
      box.innerHTML = groups.map(function (g, i) {
        return '<span class="g"><b>' + g[0] + '</b><span>' + g[1] + '</span></span>' + (i < 3 ? '<i class="bx-sep">:</i>' : '');
      }).join('');
    }
    render();
    if (tick) clearInterval(tick);
    tick = setInterval(render, 1000);
  }

  /* ---------- views ---------- */
  function viewBar(title, sub) {
    return '<div class="bx-viewbar">' +
      '<button class="bx-back" type="button" data-back aria-label="رجوع">' + ico('back') + '</button>' +
      '<div><h1>' + esc(title) + '</h1>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' +
      '</div>';
  }

  function home() {
    var now = new Date();
    var h = SITE.hero, p = SITE.progress;
    var html = '';

    html += '<section class="bx-hero">' +
      '<p class="bx-hero-label">' + esc(h.label) + '</p>' +
      '<div class="bx-count" id="bxCount"></div>' +
      '<p class="bx-hero-sub"><b>' + esc(h.title) + '</b> · ' + esc(h.place) + '</p>' +
      '<span class="bx-pill">' + ico('pin') + esc(h.place) + '</span>' +
      '<p class="bx-hero-note">' + esc(h.note) + '</p>' +
      '</section>';

    html += '<div class="bx-strip">' + SITE.strip.map(function (c) {
      return '<div><b>' + esc(c.v) + '</b><span>' + esc(c.k) + '</span></div>';
    }).join('') + '</div>';

    html += '<p class="bx-dateline"><b>' + gregDate(now) + '</b> · ' + hijriDate(now) + '</p>';

    html += '<section class="bx-progress">' +
      '<div class="bx-progress-head"><span class="bx-badge">' + ico('gift') + '</span>' +
      '<div><h2>' + esc(p.title) + '</h2><p>' + esc(p.sub) + '</p></div></div>' +
      '<div class="bx-bar"><i style="width:' + Math.max(0, Math.min(100, p.pct)) + '%"></i></div>' +
      '<div class="bx-progress-nums"><span>تم <b>' + esc(p.collected) + '</b> ' + esc(p.unit) + '</span>' +
      '<span>' + esc(p.pct) + '%</span>' +
      '<span>الهدف <b>' + esc(p.target) + '</b> ' + esc(p.unit) + '</span></div>' +
      '<p class="bx-hero-note" style="text-align:center">' + esc(p.updated) + '</p>' +
      '</section>';

    html += '<div class="bx-secttl"><h2>الوصول السريع</h2></div>';
    html += '<nav class="bx-grid">' + SITE.cards.map(function (c) {
      return '<a class="bx-card" href="' + c.href + '">' +
        '<span class="bx-card-ico">' + ico(c.icon) + '</span>' +
        '<b>' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span></a>';
    }).join('') + '</nav>';

    app.innerHTML = html;
    startCountdown();
  }

  function sectionListView() {
    var html = viewBar('الأقسام', 'نماذج لشكل الأقسام — المحتوى لسه بيتحدد');
    html += '<p class="bx-explainer">كل قسم في الموقع بيتبني بنفس الشكل ده: عنوان، وسطر شرح، وبعدها المحتوى. دوس على أي نموذج تشوف شكله.</p>';
    html += '<div class="bx-list">' + SITE.sections.map(function (s, i) {
      return '<a class="bx-row" href="#/sections/' + s.id + '">' +
        '<span class="bx-row-num">' + (i + 1) + '</span>' +
        '<span class="bx-row-main"><b>' + esc(s.title) + '</b><span>' + esc(s.sub) + '</span></span>' +
        '<span class="bx-row-chev">' + ico('chev') + '</span></a>';
    }).join('') + '</div>';
    app.innerHTML = html;
  }

  function sectionView(id) {
    var s = SITE.sections.filter(function (x) { return x.id === id; })[0];
    if (!s) return notFound();
    var html = viewBar(s.title, s.sub);
    html += '<p class="bx-explainer">' + esc(s.explainer) + '</p>';

    if (s.type === 'numbers') {
      html += '<div class="bx-numbers">' + (s.numbers || []).map(function (n) {
        return '<div><b>' + esc(n.v) + '</b><span>' + esc(n.k) + '</span></div>';
      }).join('') + '</div>';
      if (s.note) html += '<p class="bx-note" style="margin-top:12px">' + esc(s.note) + '</p>';
    } else if (!s.items || !s.items.length) {
      var e = s.empty || { title: 'لسه مفيش محتوى', text: '' };
      html += '<div class="bx-empty"><b>' + esc(e.title) + '</b>' + esc(e.text) + '</div>';
    } else {
      html += '<div class="bx-list">' + s.items.map(function (it, i) {
        return '<a class="bx-row" href="#/sections/' + s.id + '/' + it.id + '">' +
          '<span class="bx-row-num">' + (i + 1) + '</span>' +
          '<span class="bx-row-main"><b>' + esc(it.title) + '</b><span>' + esc(it.meta) + '</span></span>' +
          '<span class="bx-row-chev">' + ico('chev') + '</span></a>';
      }).join('') + '</div>';
    }
    app.innerHTML = html;
  }

  function sectionItemView(id, itemId) {
    var s = SITE.sections.filter(function (x) { return x.id === id; })[0];
    if (!s || !s.items) return notFound();
    var it = s.items.filter(function (x) { return x.id === itemId; })[0];
    if (!it) return notFound();
    var html = viewBar(it.title, s.title);
    html += '<section class="bx-panel"><p>' + esc(it.body) + '</p>';
    if (it.facts && it.facts.length) {
      html += '<div class="bx-facts">' + it.facts.map(function (f) {
        return '<div><span>' + esc(f.k) + '</span><b>' + esc(f.v) + '</b></div>';
      }).join('') + '</div>';
    }
    html += '</section>';
    html += '<p class="bx-note">ده محتوى تجريبي للشكل بس.</p>';
    app.innerHTML = html;
  }

  function calendarView() {
    var rows = [
      { t: 'حملة الشتاء', d: '31 ديسمبر 2026', m: 'نموذج — موعد تجريبي' },
      { t: 'توزيع شنط الشهر', d: '5 يناير 2027', m: 'نموذج — موعد تجريبي' },
      { t: 'قافلة طبية', d: '18 يناير 2027', m: 'نموذج — موعد تجريبي' }
    ];
    var html = viewBar('التقويم', 'المواعيد الجاية');
    html += '<p class="bx-explainer">أي موعد جاي للجمعية بيظهر هنا وفي العدّاد اللي على الرئيسية.</p>';
    html += '<div class="bx-list">' + rows.map(function (r, i) {
      return '<div class="bx-row"><span class="bx-row-num">' + (i + 1) + '</span>' +
        '<span class="bx-row-main"><b>' + esc(r.t) + '</b><span>' + esc(r.d) + ' · ' + esc(r.m) + '</span></span>' +
        '<span class="bx-row-chev">' + ico('clock') + '</span></div>';
    }).join('') + '</div>';
    app.innerHTML = html;
  }

  function numbersView() {
    var rows = SITE.strip;
    var html = viewBar('الأرقام', 'أثر الجمعية');
    html += '<p class="bx-explainer">أرقام الجمعية المنشورة على موقعها، مجمّعة في مكان واحد. كل رقم ليه مصدر في صفحة «المصادر».</p>';
    html += '<div class="bx-numbers">' + rows.map(function (r) {
      return '<div><b>' + esc(r.v) + '</b><span>' + esc(r.k) + '</span></div>';
    }).join('') + '</div>';
    html += '<p class="bx-note" style="margin-top:12px">الأرقام دي من صفحة الجمعية الحالية، ومحتاجة تأكيد وتاريخ تحديث قبل النشر النهائي.</p>';
    app.innerHTML = html;
  }

  function sourcesView() {
    var html = viewBar('المصادر', 'مصدر كل رقم ومحتوى');
    html += '<p class="bx-explainer">كل رقم في الموقع لازم يكون له مصدر وتاريخ. ده اللي بيمنع أي رقم قديم إنه يفضل معروض كأنه حالي.</p>';
    html += '<section class="bx-panel"><h3>الأرقام</h3><p>مأخوذة من صفحة «أثرنا بالأرقام» على موقع الجمعية الحالي (basma-khair.vercel.app)، ومحتاجة تأكيد من الجمعية وتاريخ تحديث.</p></section>';
    html += '<section class="bx-panel"><h3>بيانات التسجيل</h3><p>مشهرة برقم 2510 لسنة 2015 — وزارة التضامن الاجتماعي. الرقم الموحد 21101031402921.</p></section>';
    html += '<section class="bx-panel"><h3>الصور والشعار</h3><p>الشعار والصور من أصول موقع الجمعية نفسها.</p></section>';
    html += '<p class="bx-note warn">النسخة دي تجريبية: مفيش أي بيانات حقيقية عن أسر أو مستفيدين، ومفيش تبرع إلكتروني.</p>';
    app.innerHTML = html;
  }

  function aboutView() {
    var html = viewBar('عن الجمعية', SITE.full);
    html += '<section class="bx-panel"><h3>' + esc(SITE.full) + '</h3>' +
      '<p>' + esc(SITE.tagline) + ' — ' + esc(SITE.reg) + '.</p>' +
      '<div class="bx-facts">' +
      '<div><span>التسجيل</span><b>2510 / 2015</b></div>' +
      '<div><span>المقر</span><b>نبروه — الدقهلية</b></div>' +
      '<div><span>الرقم الموحد</span><b>21101031402921</b></div>' +
      '<div><span>للاستفسار</span><b dir="ltr">01012499991</b></div>' +
      '</div></section>';
    html += '<p class="bx-note">التبرع في مقر الجمعية فقط — مفيش تحويلات ولا مندوبين.</p>';
    app.innerHTML = html;
  }

  function themeView() {
    var cur = currentTheme();
    var html = viewBar('شكل الموقع', 'اختيارك بيتحفظ على جهازك');
    html += '<p class="bx-explainer">أربع أشكال. الاختيار بيتحفظ في المتصفح، والموقع مش بيقلب لوحده بالليل.</p>';
    html += '<div class="bx-themes">' + THEMES.map(function (t) {
      return '<button class="bx-theme" type="button" data-theme-pick="' + t.id + '" aria-pressed="' + (t.id === cur) + '">' +
        '<span class="bx-swatch" style="background:' + t.swatch + '"></span>' +
        '<span><b>' + esc(t.name) + '</b><small>' + esc(t.note) + '</small></span></button>';
    }).join('') + '</div>';
    app.innerHTML = html;
  }

  function installView() {
    var html = viewBar('تثبيت التطبيق', 'زي أي تطبيق على الشاشة');
    html += '<p class="bx-explainer">الموقع بيشتغل كتطبيق: أيقونة على الشاشة، ويفتح من غير شريط المتصفح.</p>';
    html += '<section class="bx-panel"><h3>على الأندرويد</h3><ol class="bx-steps"><li>افتح الموقع في كروم.</li><li>دوس على النقط الثلاثة فوق.</li><li>اختار «إضافة إلى الشاشة الرئيسية».</li></ol></section>';
    html += '<section class="bx-panel"><h3>على الآيفون</h3><ol class="bx-steps"><li>افتح الموقع في سفاري.</li><li>دوس على زرار المشاركة.</li><li>اختار «إضافة إلى الشاشة الرئيسية».</li></ol></section>';
    html += '<p style="text-align:center;margin-top:14px"><button class="bx-btn" type="button" id="installBtn2">' + ico('down') + ' ثبّت دلوقتي</button></p>';
    app.innerHTML = html;
    var b = document.getElementById('installBtn2');
    if (b) b.addEventListener('click', doInstall);
  }

  function contactView() {
    var html = viewBar('تواصل', 'المقر والموبايل');
    html += '<section class="bx-panel">' +
      '<div class="bx-facts">' +
      '<div><span>المقر</span><b>' + esc(SITE.address) + '</b></div>' +
      '<div><span>للاستفسار</span><b dir="ltr">' + esc(SITE.phone) + '</b></div>' +
      '</div>' +
      '<p style="margin-top:12px">واتساب للاستفسارات فقط — لا تُستلم أي تبرعات عليه.</p>' +
      '<p><a class="bx-btn ghost" href="https://wa.me/' + SITE.whatsapp + '" target="_blank" rel="noopener">' + ico('phone') + ' افتح واتساب</a></p>' +
      '</section>';
    html += '<p class="bx-note">التبرع نقديًا أو عينيًا في المقر فقط، وتأكد من استلام إيصال التبرع قبل ما تمشي.</p>';
    app.innerHTML = html;
  }

  function reportView() {
    var html = viewBar('بلّغ عن مشكلة', 'كلمة واحدة تكفي');
    html += '<p class="bx-explainer">لو حاجة في الموقع مش شغالة أو رقم غلط، ابعتلنا على الرقم ده.</p>';
    html += '<section class="bx-panel"><p>كلّمني على <b dir="ltr">' + esc(SITE.phone) + '</b> أو ابعت رسالة واتساب، وقول المشكلة في سطر.</p>' +
      '<p><a class="bx-btn" href="https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent('مشكلة في موقع بصمة خير: ') + '" target="_blank" rel="noopener">' + ico('phone') + ' ابعت على واتساب</a></p></section>';
    app.innerHTML = html;
  }

  function notFound() {
    var html = viewBar('الصفحة مش موجودة', '');
    html += '<div class="bx-empty"><b>مفيش حاجة هنا</b>ارجع للرئيسية وجرب تاني.</div>';
    app.innerHTML = html;
  }

  /* ---------- router ---------- */
  function route() {
    var hash = (location.hash || '#/').replace(/^#/, '');
    var parts = hash.split('/').filter(Boolean);
    if (!parts.length) { home(); return; }
    switch (parts[0]) {
      case 'sections':
        if (parts.length === 1) return sectionListView();
        if (parts.length === 2) return sectionView(parts[1]);
        return sectionItemView(parts[1], parts[2]);
      case 'calendar': return calendarView();
      case 'numbers': return numbersView();
      case 'sources': return sourcesView();
      case 'about': return aboutView();
      case 'theme': return themeView();
      case 'install': return installView();
      case 'contact': return contactView();
      case 'report': return reportView();
      default: return notFound();
    }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var back = e.target.closest('[data-back]');
    if (back) {
      if (history.length > 1) history.back(); else location.hash = '#/';
      return;
    }
    var pick = e.target.closest('[data-theme-pick]');
    if (pick) {
      applyTheme(pick.getAttribute('data-theme-pick'));
      themeView();
    }
  });

  window.addEventListener('hashchange', function () {
    route();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  });

  /* ---------- install ---------- */
  var deferredPrompt = null;
  function doInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
    } else {
      location.hash = '#/install';
    }
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var b = document.getElementById('installBtn');
    if (b) b.hidden = false;
  });
  var ib = document.getElementById('installBtn');
  if (ib) ib.addEventListener('click', doInstall);

  /* ---------- boot ---------- */
  var qTheme = new URLSearchParams(location.search).get('theme');
  applyTheme(qTheme && THEMES.some(function (t) { return t.id === qTheme; }) ? qTheme : currentTheme());
  route();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
