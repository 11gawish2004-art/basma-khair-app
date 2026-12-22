/* نور — قرآن وأذكار */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var THEMES = [
    { id: 'light',    name: 'فاتح',      note: 'أبيض وأخضر', swatch: 'linear-gradient(135deg,#fbf8f1 50%,#0e7a43 50%)' },
    { id: 'darkgreen',name: 'كحلي غامق', note: 'غامق ومريح',  swatch: 'linear-gradient(135deg,#07271a 50%,#3fbf7f 50%)' },
    { id: 'charcoal', name: 'فحمي',      note: 'رمادي غامق',  swatch: 'linear-gradient(135deg,#151816 50%,#57c98c 50%)' },
    { id: 'sand',     name: 'رملي',      note: 'بيج وذهبي',   swatch: 'linear-gradient(135deg,#fdf8ee 50%,#b0873a 50%)' }
  ];
  var PRAYERS = [
    { k: 'Fajr', ar: 'الفجر' }, { k: 'Sunrise', ar: 'الشروق' }, { k: 'Dhuhr', ar: 'الظهر' },
    { k: 'Asr', ar: 'العصر' }, { k: 'Maghrib', ar: 'المغرب' }, { k: 'Isha', ar: 'العشاء' }
  ];
  var METHOD_NOTE = 'طريقة الحساب: الهيئة المصرية العامة للمساحة (Aladhan)';
  var RADIO = [
    { id: 'tarateel', name: 'إذاعة الترتيل', sub: 'تلاوات متواصلة على مدار اليوم', url: 'https://qurango.net/radio/tarateel' },
    { id: 'tafseer',  name: 'إذاعة التفسير', sub: 'تفسير متواصل للقرآن الكريم',      url: 'https://qurango.net/radio/tafseer' }
  ];
  var ICONS = {
    quran: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h7M8 11h7M8 15h5"/>',
    radio: '<circle cx="12" cy="12" r="2.5"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.5 4.5a10.6 10.6 0 0 0 0 15M19.5 4.5a10.6 10.6 0 0 1 0 15"/>',
    beads: '<circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="5" cy="12" r="2"/><path d="M12 7v10M7 12h10"/>',
    dua: '<path d="M12 20s-7-4.6-7-9.4A4 4 0 0 1 12 7a4 4 0 0 1 7 3.6C19 15.4 12 20 12 20Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
    book: '<path d="M4 19V6a2 2 0 0 1 2-2h5v17H6a2 2 0 0 1-2-2Z"/><path d="M20 19V6a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 0 2-2Z"/>',
    down: '<path d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14"/>',
    back: '<path d="M9 6l6 6-6 6"/>',
    chev: '<path d="M15 6l-6 6 6 6"/>',
    play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    reset: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.6"/>'
  };

  /* ---------- helpers ---------- */
  function ico(n, cls) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + (ICONS[n] || '') + '</svg>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function store(key, val) {
    try {
      if (val === undefined) { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
    return null;
  }
  function api(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctl = window.AbortController ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); reject(new Error('timeout')); }, ms || 12000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      }).then(function (j) { clearTimeout(t); resolve(j); })
        .catch(function (e) { clearTimeout(t); reject(e); });
    });
  }
  function loading(msg) { return '<div class="bx-loading"><span class="bx-spin"></span>' + esc(msg || 'بيجيب البيانات…') + '</div>'; }
  function fail(msg) { return '<div class="bx-empty"><b>مش قادر أجيب البيانات</b>' + esc(msg || 'اتأكد من الاتصال وجرّب تاني.') + '</div>'; }
  function gregDate(d) {
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
    catch (e) { return d.toDateString(); }
  }
  function viewBar(title, sub) {
    return '<div class="bx-viewbar"><button class="bx-back" type="button" data-back aria-label="رجوع">' + ico('back') + '</button>' +
      '<div><h1>' + esc(title) + '</h1>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div>';
  }

  /* ---------- theme ---------- */
  function currentTheme() { var t = store('noor-theme'); return t && THEMES.some(function (x) { return x.id === t; }) ? t : 'light'; }
  function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', id === 'light' || id === 'sand' ? '#0a4d30' : '#07271a');
    store('noor-theme', id);
  }

  /* ---------- city + location ---------- */
  function currentCity() {
    var c = store('noor-city');
    return (c && typeof c.lat === 'number') ? c : DATA.cities[0];
  }
  function setCity(c) { store('noor-city', c); }
  function cityLabel(c) { return (c.g && c.g !== c.n) ? c.n + '، ' + c.g : c.n; }
  function haversine(a1, o1, a2, o2) {
    var R = 6371, dLat = (a2 - a1) * Math.PI / 180, dLon = (o2 - o1) * Math.PI / 180;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a1 * Math.PI / 180) * Math.cos(a2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  function nearestCity(lat, lng) {
    var best = DATA.cities[0], bd = 1e9;
    DATA.cities.forEach(function (c) {
      var d = haversine(lat, lng, c.lat, c.lng);
      if (d < bd) { bd = d; best = c; }
    });
    return { city: best, km: bd };
  }
  /* يرجع {ok:true, city} أو {ok:false, reason} */
  function detectLocation() {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) return resolve({ ok: false, reason: 'unavailable' });
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = +pos.coords.latitude.toFixed(4), lng = +pos.coords.longitude.toFixed(4);
        var near = nearestCity(lat, lng);
        var base = { n: near.city.n, g: near.city.g, lat: lat, lng: lng, detected: true, km: Math.round(near.km) };
        api('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + lat + '&longitude=' + lng + '&localityLanguage=ar', 8000)
          .then(function (j) {
            var name = (j.city || j.locality || '').trim();
            var gov = (j.principalSubdivision || '').replace(/^محافظة\s*/, '').trim();
            if (name) base.n = name;
            if (gov) base.g = gov;
            resolve({ ok: true, city: base });
          })
          .catch(function () { resolve({ ok: true, city: base, noName: true }); });
      }, function (err) {
        resolve({ ok: false, reason: (err && err.code === 1) ? 'denied' : 'unavailable' });
      }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 });
    });
  }

  /* ---------- prayer times ---------- */
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function getTimings(d) {
    var c = currentCity(), key = 'noor-pt|' + c.lat + ',' + c.lng + '|' + dkey(d), hit = store(key);
    if (hit) return Promise.resolve(hit);
    var ds = pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear();
    var url = 'https://api.aladhan.com/v1/timings/' + ds + '?latitude=' + c.lat + '&longitude=' + c.lng + '&method=5';
    return api(url).then(function (j) {
      var dd = j.data;
      var mon = String(dd.date.hijri.month.ar).replace(/[\u064B-\u0652\u0670]/g, '');
      var out = { timings: {}, hijri: dd.date.hijri.day + ' ' + mon + ' ' + dd.date.hijri.year + ' هـ' };
      PRAYERS.forEach(function (p) { out.timings[p.k] = dd.timings[p.k].slice(0, 5); });
      store(key, out);
      return out;
    });
  }
  function timeToday(hhmm, dayOffset) {
    var p = hhmm.split(':'), d = new Date();
    d.setDate(d.getDate() + (dayOffset || 0));
    d.setHours(parseInt(p[0], 10), parseInt(p[1], 10), 0, 0);
    return d;
  }

  var tickTimer = null, nextInfo = null;
  function startTicker() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    var box = document.getElementById('bxCount');
    if (!box) return;
    tickTimer = setInterval(function () {
      if (!nextInfo) return;
      var diff = nextInfo.at - Date.now();
      if (diff <= 0) { clearInterval(tickTimer); tickTimer = null; home(); return; }
      var s = Math.floor(diff / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
      var groups = [[pad(h), 'ساعة'], [pad(m), 'دقيقة'], [pad(s % 60), 'ثانية']];
      box.innerHTML = groups.map(function (g, i) {
        return '<span class="g"><b>' + g[0] + '</b><span>' + g[1] + '</span></span>' + (i < 2 ? '<i class="bx-sep">:</i>' : '');
      }).join('');
    }, 1000);
  }

  /* ---------- home ---------- */
  function home() {
    var city = currentCity();
    var html = '';
    html += '<section class="bx-hero">' +
      '<p class="bx-hero-label" id="heroLabel">الصلاة الجاية</p>' +
      '<div class="bx-count" id="bxCount"><span class="g"><b>--</b><span>ساعة</span></span></div>' +
      '<p class="bx-hero-sub" id="heroSub">بحسب مواقيت ' + esc(city.n) + '</p>' +
      '<a class="bx-pill" href="#/times">' + ico('pin') + '<span id="heroCity">' + esc(cityLabel(city)) + '</span></a>' +
      '<p class="bx-hero-note" id="heroGeo">' + (city.detected ? 'موقعك الحالي' : 'مدينة مختارة — دوس تغيّرها') + '</p>' +
      '</section>';
    html += '<div class="bx-strip" id="bxStrip">' + PRAYERS.map(function (p) {
      return '<div data-p="' + p.k + '"><b>--:--</b><span>' + p.ar + '</span></div>';
    }).join('') + '</div>';
    html += '<p class="bx-dateline" id="bxDate">' + gregDate(new Date()) + '</p>';
    html += '<div class="bx-secttl"><h2>الوصول السريع</h2></div>';
    html += '<nav class="bx-grid">' + [
      { href: '#/quran', icon: 'quran', title: 'القرآن', sub: 'قراءة وسماع' },
      { href: '#/radio', icon: 'radio', title: 'الإذاعة', sub: 'بث مباشر' },
      { href: '#/adhkar', icon: 'moon', title: 'الأذكار', sub: 'نص' },
      { href: '#/duas', icon: 'dua', title: 'الأدعية', sub: 'من القرآن' },
      { href: '#/times', icon: 'clock', title: 'المواقيت', sub: 'مواقيت اليوم' },
      { href: '#/tasbih', icon: 'beads', title: 'السبحة', sub: 'عدّ التسبيح' },
      { href: '#/khatma', icon: 'book', title: 'الختمة', sub: 'متابعة الورد' },
      { href: '#/sources', icon: 'info', title: 'المصادر', sub: 'مصدر كل محتوى' },
      { href: '#/install', icon: 'down', title: 'تثبيت التطبيق', sub: 'على الشاشة' }
    ].map(function (c) {
      return '<a class="bx-card" href="' + c.href + '"><span class="bx-card-ico">' + ico(c.icon) + '</span><b>' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span></a>';
    }).join('') + '</nav>';
    app.innerHTML = html;

    if (!store('noor-city') && !store('noor-geo-asked')) {
      store('noor-geo-asked', true);
      var hg = document.getElementById('heroGeo');
      if (hg) hg.textContent = 'بحدد موقعك…';
      detectLocation().then(function (r) {
        if (r.ok) { setCity(r.city); home(); }
        else {
          var el = document.getElementById('heroGeo');
          if (el) el.textContent = 'مقدرناش نحدد موقعك — المواقيت لمدينة ' + currentCity().n;
        }
      });
    }

    getTimings(new Date()).then(function (today) {
      var strip = document.getElementById('bxStrip');
      if (!strip) return;
      PRAYERS.forEach(function (p) {
        var cell = strip.querySelector('[data-p="' + p.k + '"]');
        if (cell) cell.querySelector('b').textContent = to12(today.timings[p.k]);
      });
      var dateEl = document.getElementById('bxDate');
      if (dateEl) dateEl.innerHTML = '<b>' + gregDate(new Date()) + '</b> · ' + esc(today.hijri);
      var now = Date.now(), next = null;
      PRAYERS.forEach(function (p) {
        if (p.k === 'Sunrise') return;
        var at = timeToday(today.timings[p.k], 0).getTime();
        if (at > now && (!next || at < next.at)) next = { key: p.k, ar: p.ar, at: at };
      });
      function paint(info, tomorrowLabel) {
        nextInfo = info;
        var lbl = document.getElementById('heroLabel');
        var sub = document.getElementById('heroSub');
        if (lbl) lbl.textContent = 'الصلاة الجاية';
        if (sub) sub.innerHTML = '<b>' + esc(info.ar) + (tomorrowLabel ? ' (غدًا)' : '') + '</b> ' + to12(info.hhmm) + ' · يتبقى';
        var cell = document.querySelector('.bx-strip div.is-next');
        if (cell) cell.classList.remove('is-next');
        var c2 = document.querySelector('.bx-strip [data-p="' + info.key + '"]');
        if (c2) c2.classList.add('is-next');
        startTicker();
        if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
        startTicker();
      }
      if (next) {
        paint({ key: next.key, ar: next.ar, at: next.at, hhmm: today.timings[next.key] });
      } else {
        getTimings(new Date(Date.now() + 86400000)).then(function (tom) {
          paint({ key: 'Fajr', ar: 'الفجر', at: timeToday(tom.timings.Fajr, 1).getTime(), hhmm: tom.timings.Fajr }, true);
        }).catch(function () {});
      }
    }).catch(function () {
      var strip = document.getElementById('bxStrip');
      if (strip) strip.insertAdjacentHTML('afterend', '<p class="bx-note warn" style="margin-top:12px">مش قادر أجيب المواقيت دلوقتي. اتأكد من الاتصال، أو افتح صفحة المواقيت وجرّب تاني.</p>');
    });
  }
  function ayahLabel(n) {
    if (n === 1) return 'آية واحدة';
    if (n === 2) return 'آيتان';
    if (n >= 3 && n <= 10) return n + ' آيات';
    return n + ' آية';
  }
  function to12(hhmm) {
    if (!hhmm) return '--:--';
    var p = hhmm.split(':'), h = parseInt(p[0], 10), m = p[1];
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + m + ' ' + suffix;
  }

  /* ---------- times ---------- */
  function timesView() {
    var city = currentCity();
    var html = viewBar('مواقيت الصلاة', cityLabel(city) + ' · ' + METHOD_NOTE);
    html += '<div class="bx-panel">' +
      '<p class="bx-geo" id="geoStatus">' + (city.detected ? 'موقعك الحالي: ' : 'المواقيت لمدينة مختارة: ') +
      '<b>' + esc(cityLabel(city)) + '</b></p>' +
      '<button class="bx-btn ghost sm" type="button" id="geoBtn" style="margin-top:10px">' + ico('pin') + ' حدّد موقعي تلقائيًا</button>' +
      '<p class="bx-note warn" id="geoNote" hidden style="margin-top:10px"></p>' +
      '</div>';
    html += '<div id="timesBody">' + loading('بيجيب المواقيت…') + '</div>';
    html += '<div class="bx-secttl" style="margin-top:20px"><h2>المدن والمحافظات</h2></div>';
    html += '<div class="bx-field"><input class="bx-input" id="citySearch" placeholder="اكتب اسم المدينة أو المحافظة…" autocomplete="off"></div>';
    html += '<div id="cityList"></div>';
    html += '<p class="bx-note" style="margin-top:12px">' + esc(METHOD_NOTE) + ' — المواقيت بتوقيت المدينة المختارة، وبتتحفظ على الجهاز بعد أول تحميل.</p>';
    app.innerHTML = html;

    getTimings(new Date()).then(function (t) {
      var body = document.getElementById('timesBody');
      if (!body) return;
      body.innerHTML = '<p class="bx-dateline" style="margin:0 0 10px"><b>' + gregDate(new Date()) + '</b> · ' + esc(t.hijri) + '</p>' +
        '<div class="bx-list">' + PRAYERS.map(function (p) {
          return '<div class="bx-row"><span class="bx-row-num">' + ico(p.k === 'Sunrise' ? 'clock' : 'moon') + '</span>' +
            '<span class="bx-row-main"><b>' + p.ar + '</b></span>' +
            '<span style="font-weight:800;font-variant-numeric:tabular-nums">' + to12(t.timings[p.k]) + '</span></div>';
        }).join('') + '</div>';
    }).catch(function (e) {
      var body = document.getElementById('timesBody');
      if (body) body.innerHTML = fail('المواقيت جاية من Aladhan، والطلب فشل (' + esc(e.message) + ').');
    });

    function renderCities(filter) {
      var box = document.getElementById('cityList');
      if (!box) return;
      var q = (filter || '').trim();
      var groups = {}, keys = [];
      DATA.cities.forEach(function (c) {
        if (q && c.n.indexOf(q) === -1 && c.g.indexOf(q) === -1) return;
        if (!groups[c.g]) { groups[c.g] = []; keys.push(c.g); }
        groups[c.g].push(c);
      });
      if (!keys.length) { box.innerHTML = '<div class="bx-empty"><b>مفيش نتيجة</b>جرّب اسم مدينة أو محافظة تاني.</div>'; return; }
      var cur = currentCity();
      box.innerHTML = keys.map(function (g) {
        return '<div class="bx-gov"><h3>' + esc(g) + '</h3><div class="bx-chips">' + groups[g].map(function (c) {
          var sel = (c.n === cur.n && c.g === cur.g);
          return '<button class="qn-chip" type="button" data-city="' + esc(c.n) + '|' + esc(c.g) + '" aria-pressed="' + sel + '">' + esc(c.n) + '</button>';
        }).join('') + '</div></div>';
      }).join('');
      [].forEach.call(box.querySelectorAll('[data-city]'), function (b) {
        b.addEventListener('click', function () {
          var parts = b.getAttribute('data-city').split('|');
          var c = DATA.cities.filter(function (x) { return x.n === parts[0] && x.g === parts[1]; })[0];
          if (c) { setCity({ n: c.n, g: c.g, lat: c.lat, lng: c.lng }); timesView(); }
        });
      });
    }
    renderCities('');
    var cs = document.getElementById('citySearch');
    if (cs) cs.addEventListener('input', function () { renderCities(cs.value); });

    var geo = document.getElementById('geoBtn');
    if (geo) geo.addEventListener('click', function () {
      geo.textContent = 'بحدد موقعك…';
      detectLocation().then(function (r) {
        if (r.ok) { setCity(r.city); timesView(); return; }
        geo.innerHTML = ico('pin') + ' حدّد موقعي تلقائيًا';
        var n = document.getElementById('geoNote');
        if (n) {
          n.hidden = false;
          n.textContent = (r.reason === 'denied'
            ? 'إذن الموقع مرفوض، فالمواقيت اللي فوق لمدينة '
            : 'مش قادر أحدد موقعك دلوقتي، فالمواقيت اللي فوق لمدينة ') + currentCity().n +
            '. اختار مدينتك من القائمة تحت، وهتتحفظ.';
        }
      });
    });
  }

  /* ---------- quran ---------- */
  var surahCache = {};
  var audioEl = null, playing = -1, playingList = [];
  function quranList() {
    var html = viewBar('المصحف', '١١٤ سورة · رسم عثماني');
    html += '<div class="bx-field"><input class="bx-input" id="qSearch" placeholder="دوّر على سورة بالاسم…" autocomplete="off"></div>';
    html += '<div class="bx-list" id="qList">' + DATA.surahs.map(function (s) {
      return '<a class="bx-row" data-name="' + esc(s.name) + '" href="#/quran/' + s.n + '">' +
        '<span class="bx-row-num">' + s.n + '</span>' +
        '<span class="bx-row-main"><b>' + esc(s.name) + '</b><span>' + ayahLabel(s.ayahs) + ' · ' + s.type + '</span></span>' +
        '<span class="bx-row-chev">' + ico('chev') + '</span></a>';
    }).join('') + '</div>';
    app.innerHTML = html;
    var q = document.getElementById('qSearch');
    if (q) q.addEventListener('input', function () {
      var v = q.value.trim();
      [].forEach.call(document.querySelectorAll('#qList .bx-row'), function (r) {
        r.style.display = (!v || r.getAttribute('data-name').indexOf(v) !== -1) ? '' : 'none';
      });
    });
  }

  function surahView(n) {
    var s = DATA.surahs.filter(function (x) { return x.n === n; })[0];
    if (!s) return notFound();
    var reciter = store('noor-reciter') || DATA.reciters[0].id;
    var html = viewBar(s.name, ayahLabel(s.ayahs) + ' · ' + s.type);
    html += '<div class="bx-field"><label for="recSel">القارئ</label><select class="bx-select" id="recSel">' +
      DATA.reciters.map(function (r) { return '<option value="' + r.id + '"' + (r.id === reciter ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') +
      '</select></div>';
    html += '<div class="qn-player"><button class="bx-btn sm" type="button" id="playAll">' + ico('play') + ' تشغيل</button>' +
      '<div class="qn-player-info"><b id="playTitle">تلاوة السورة</b><span id="playState">اضغط تشغيل تسمع آية بآية</span></div></div>';
    html += '<div id="surahBody">' + loading('بيجيب السورة…') + '</div>';
    app.innerHTML = html;
    var sel = document.getElementById('recSel');
    if (sel) sel.addEventListener('change', function () { store('noor-reciter', sel.value); surahView(n); });

    loadSurah(n, reciter).then(function (data) {
      var body = document.getElementById('surahBody');
      if (!body) return;
      var out = '';
      if (n !== 1 && n !== 9) out += '<p class="qn-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>';
      out += data.ayahs.map(function (a, i) {
        return '<div class="qn-ayah" data-i="' + i + '">' +
          '<p class="qn-ayah-text">' + esc(a.text) + '</p>' +
          '<div class="qn-ayah-foot"><span class="qn-ayah-hint">اضغط للتفسير</span><span class="qn-ayah-num">' + a.numberInSurah + '</span></div>' +
          '<div class="qn-tafsir" hidden></div></div>';
      }).join('');
      body.innerHTML = out;
      playingList = data.ayahs.map(function (a) { return a.audio; });
      bindAyahs(n, data);
      var btn = document.getElementById('playAll');
      if (btn) btn.addEventListener('click', function () { togglePlay(0, data); });
    }).catch(function (e) {
      var body = document.getElementById('surahBody');
      if (body) body.innerHTML = fail('نص السورة والتلاوة من Al Quran Cloud، والطلب فشل (' + esc(e.message) + ').');
    });
  }

  function loadSurah(n, reciter) {
    var key = n + '|' + reciter;
    if (surahCache[key]) return Promise.resolve(surahCache[key]);
    return api('https://api.alquran.cloud/v1/surah/' + n + '/editions/quran-uthmani,' + reciter, 15000).then(function (j) {
      var text = j.data[0].ayahs, aud = j.data[1].ayahs, out = { ayahs: [] };
      for (var i = 0; i < text.length; i++) {
        out.ayahs.push({ numberInSurah: text[i].numberInSurah, text: text[i].text.replace(/^\ufeff/, ''), audio: aud[i] ? aud[i].audio : null });
      }
      surahCache[key] = out;
      return out;
    });
  }

  function bindAyahs(n, data) {
    [].forEach.call(document.querySelectorAll('.qn-ayah'), function (el) {
      el.addEventListener('click', function (ev) {
        if (ev.target.closest('.qn-tafsir')) return;
        var i = +el.getAttribute('data-i');
        var box = el.querySelector('.qn-tafsir');
        if (!box.hidden) { box.hidden = true; return; }
        box.hidden = false;
        box.innerHTML = '<div class="qn-tafsir-head">' + DATA.tafsirs.map(function (t, k) {
          return '<button class="qn-chip" type="button" data-t="' + t.id + '" aria-pressed="' + (k === 0) + '">' + esc(t.name) + '</button>';
        }).join('') + '</div><div class="qn-tafsir-body">' + loading('بيجيب التفسير…') + '</div>';
        [].forEach.call(box.querySelectorAll('.qn-chip'), function (chip) {
          chip.addEventListener('click', function () {
            [].forEach.call(box.querySelectorAll('.qn-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
            chip.setAttribute('aria-pressed', 'true');
            loadTafsir(n, data.ayahs[i].numberInSurah, chip.getAttribute('data-t'), box.querySelector('.qn-tafsir-body'));
          });
        });
        loadTafsir(n, data.ayahs[i].numberInSurah, DATA.tafsirs[0].id, box.querySelector('.qn-tafsir-body'));
      });
    });
  }

  function loadTafsir(s, a, id, target) {
    target.innerHTML = loading('بيجيب التفسير…');
    api('https://api.quran.com/api/v4/tafsirs/' + id + '/by_ayah/' + s + ':' + a, 15000).then(function (j) {
      var html = (j.tafsir && j.tafsir.text) || '';
      var txt = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\n{2,}/g, '\n\n').trim();
      target.innerHTML = txt ? txt.split('\n').filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')
        : '<p>مفيش نص تفسير متاح للآية دي في المصدر المختار.</p>';
    }).catch(function () { target.innerHTML = '<p>مش قادر أجيب التفسير دلوقتي.</p>'; });
  }

  function togglePlay(i, data) {
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'none'; }
    var btn = document.getElementById('playAll');
    if (playing === i && !audioEl.paused) {
      audioEl.pause();
      if (btn) btn.innerHTML = ico('play') + ' تشغيل';
      setState('متوقف');
      return;
    }
    playIndex(i, data);
  }
  function setState(t) { var s = document.getElementById('playState'); if (s) s.textContent = t; }
  function playIndex(i, data) {
    var btn = document.getElementById('playAll');
    if (!data.ayahs[i] || !data.ayahs[i].audio) { setState('مفيش تلاوة للآية دي'); return; }
    playing = i;
    audioEl.src = data.ayahs[i].audio;
    audioEl.play().catch(function () { setState('المتصفح منع التشغيل — اضغط تاني'); });
    if (btn) btn.innerHTML = ico('pause') + ' إيقاف';
    setState('آية ' + data.ayahs[i].numberInSurah);
    [].forEach.call(document.querySelectorAll('.qn-ayah'), function (el) {
      el.classList.toggle('is-playing', +el.getAttribute('data-i') === i);
    });
    audioEl.onended = function () {
      if (i + 1 < data.ayahs.length) playIndex(i + 1, data);
      else { playing = -1; if (btn) btn.innerHTML = ico('play') + ' تشغيل'; setState('خلصت السورة'); }
    };
  }

  /* ---------- radio ---------- */
  function radioView() {
    var html = viewBar('إذاعة القرآن', 'بث مباشر · يحتاج إنترنت');
    html += '<p class="bx-explainer">بث مستمر. لو قفلت الشاشة أو خرجت من الصفحة الوقف بيتوقف، عشان المتصفح بيمنع الصوت في الخلفية على أغلب الأجهزة.</p>';
    html += RADIO.map(function (r) {
      return '<div class="rd-card"><span class="rd-live"><i></i> مباشر</span>' +
        '<h3>' + esc(r.name) + '</h3><p>' + esc(r.sub) + '</p>' +
        '<button class="bx-btn" type="button" data-radio="' + r.id + '">' + ico('play') + ' تشغيل</button>' +
        '<audio id="audio-' + r.id + '" preload="none" src="' + r.url + '"></audio></div>';
    }).join('');
    html += '<p class="bx-note">البث من Qurango (qurango.net). لو البث مش شغال عندك، جرّب الإذاعة التانية أو ارجع بعد شوية.</p>';
    app.innerHTML = html;
    [].forEach.call(document.querySelectorAll('[data-radio]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-radio');
        [].forEach.call(document.querySelectorAll('audio'), function (a) {
          if (a.id !== 'audio-' + id) { a.pause(); var other = document.querySelector('[data-radio="' + a.id.replace('audio-', '') + '"]'); if (other) other.innerHTML = ico('play') + ' تشغيل'; }
        });
        var el = document.getElementById('audio-' + id);
        if (el.paused) { el.play().then(function () { b.innerHTML = ico('pause') + ' إيقاف'; }).catch(function () { b.textContent = 'البث مش راضي يشتغل — جرّب تاني'; }); }
        else { el.pause(); b.innerHTML = ico('play') + ' تشغيل'; }
      });
    });
  }

  /* ---------- adhkar ---------- */
  function adhkarList() {
    var html = viewBar('الأذكار', 'أذكار وأدعية بحسب المناسبة');
    html += '<p class="bx-explainer">من «حصن المسلم». اختار الباب تشوف الأذكار بنصها وعدد التكرار.</p>';
    html += '<div id="zkBody">' + loading('بيجيب الأبواب…') + '</div>';
    app.innerHTML = html;
    loadAdhkarIndex().then(function (list) {
      var body = document.getElementById('zkBody');
      if (!body) return;
      body.innerHTML = '<div class="bx-list">' + list.map(function (c, i) {
        return '<a class="bx-row" href="#/adhkar/' + c.ID + '">' +
          '<span class="bx-row-num">' + (i + 1) + '</span>' +
          '<span class="bx-row-main"><b>' + esc(c.TITLE) + '</b><span>اقرأ الباب</span></span>' +
          '<span class="bx-row-chev">' + ico('chev') + '</span></a>';
      }).join('') + '</div>';
    }).catch(function (e) {
      var body = document.getElementById('zkBody');
      if (body) body.innerHTML = fail('الأذكار جاية من hisnmuslim.com، والطلب فشل (' + esc(e.message) + ').');
    });
  }
  function loadAdhkarIndex() {
    var cached = store('noor-adhkar-index');
    if (cached && cached.length) return Promise.resolve(cached);
    return api('https://www.hisnmuslim.com/api/ar/husn_ar.json', 15000).then(function (j) {
      var list = j['العربية'] || [];
      store('noor-adhkar-index', list);
      return list;
    });
  }
  function adhkarCategory(id) {
    var html = viewBar('باب الأذكار', 'من حصن المسلم');
    html += '<div id="zkCat">' + loading('بيجيب الأذكار…') + '</div>';
    app.innerHTML = html;
    api('https://www.hisnmuslim.com/api/ar/' + id + '.json', 15000).then(function (j) {
      var key = Object.keys(j)[0], items = j[key] || [];
      var box = document.getElementById('zkCat');
      if (!box) return;
      box.innerHTML = '<div class="bx-secttl"><h2>' + esc(key) + '</h2></div>' + items.map(function (it) {
        var rep = parseInt(it.REPEAT, 10) || 1;
        return '<div class="zk-item"><p class="zk-text">' + esc(it.ARABIC_TEXT) + '</p>' +
          '<div class="zk-meta"><span>التكرار: ' + rep + '</span><span>حصن المسلم</span></div></div>';
      }).join('');
    }).catch(function (e) {
      var box = document.getElementById('zkCat');
      if (box) box.innerHTML = fail('الطلب فشل (' + esc(e.message) + ').');
    });
  }

  /* ---------- duas ---------- */
  function duasView(openIdx) {
    var html = viewBar('الأدعية', 'أدعية من القرآن الكريم');
    html += '<p class="bx-explainer">آيات فيها دعاء، بنص المصحف نفسه. اضغط على المجموعة تشوف الآيات.</p>';
    html += '<div class="bx-list">' + DATA.duas.map(function (g, i) {
      return '<button class="bx-row" type="button" data-dua="' + i + '">' +
        '<span class="bx-row-num">' + (i + 1) + '</span>' +
        '<span class="bx-row-main"><b>' + esc(g.title) + '</b><span>' + ayahLabel(g.keys.length) + '</span></span>' +
        '<span class="bx-row-chev">' + ico('chev') + '</span></button>';
    }).join('') + '</div><div id="duaBody" style="margin-top:12px"></div>';
    app.innerHTML = html;
    function openGroup(i) {
        var b = document.querySelector('[data-dua="' + i + '"]');
        if (!b) return;
        var g = DATA.duas[i];
        var box = document.getElementById('duaBody');
        box.innerHTML = loading('بيجيب الآيات…');
        Promise.all(g.keys.map(function (k) {
          var cached = store('noor-ayah|' + k);
          if (cached) return Promise.resolve(cached);
          return api('https://api.alquran.cloud/v1/ayah/' + k + '/quran-uthmani', 15000).then(function (j) {
            var o = { text: j.data.text.replace(/^\ufeff/, ''), ref: j.data.surah.name + ' · آية ' + j.data.numberInSurah };
            store('noor-ayah|' + k, o);
            return o;
          });
        })).then(function (rows) {
          box.innerHTML = '<div class="bx-secttl"><h2>' + esc(g.title) + '</h2></div>' + rows.map(function (r) {
            return '<div class="du-item"><p class="zk-text">' + esc(r.text) + '</p><div class="du-ref">' + esc(r.ref) + '</div></div>';
          }).join('');
        }).catch(function () { box.innerHTML = fail('مش قادر أجيب الآيات دلوقتي.'); });
    }
    [].forEach.call(document.querySelectorAll('[data-dua]'), function (b) {
      b.addEventListener('click', function () { openGroup(+b.getAttribute('data-dua')); });
    });
    if (typeof openIdx === 'number' && DATA.duas[openIdx]) openGroup(openIdx);
  }

  /* ---------- tasbih ---------- */
  function tasbihView() {
    var st = store('noor-tasbih') || { count: 0, target: 33, total: 0 };
    var html = viewBar('السبحة', 'عدّ التسبيح');
    html += '<div class="tb-wrap">' +
      '<div class="tb-modes">' + [33, 99, 0].map(function (t) {
        return '<button class="qn-chip" type="button" data-target="' + t + '" aria-pressed="' + (st.target === t) + '">' + (t === 0 ? 'مفتوح' : t) + '</button>';
      }).join('') + '</div>' +
      '<div class="tb-circle" id="tbCircle"><div><div class="tb-count" id="tbCount">' + st.count + '</div>' +
      '<div class="tb-label" id="tbLabel">' + (st.target ? 'من ' + st.target : 'تسبيحة') + '</div></div></div>' +
      '<p class="bx-hero-note">إجمالي التسبيح: <b id="tbTotal">' + st.total + '</b></p>' +
      '<button class="bx-btn ghost" type="button" id="tbReset">' + ico('reset') + ' تصفير</button>' +
      '</div>';
    app.innerHTML = html;
    var circle = document.getElementById('tbCircle');
    if (circle) circle.addEventListener('click', function () {
      var cur = store('noor-tasbih') || { count: 0, target: 33, total: 0 };
      cur.count++; cur.total++;
      store('noor-tasbih', cur);
      document.getElementById('tbCount').textContent = cur.count;
      document.getElementById('tbTotal').textContent = cur.total;
      if (navigator.vibrate) navigator.vibrate(8);
    });
    [].forEach.call(document.querySelectorAll('[data-target]'), function (b) {
      b.addEventListener('click', function () {
        var cur = store('noor-tasbih') || { count: 0, target: 33, total: 0 };
        cur.target = +b.getAttribute('data-target'); cur.count = 0;
        store('noor-tasbih', cur);
        tasbihView();
      });
    });
    var rs = document.getElementById('tbReset');
    if (rs) rs.addEventListener('click', function () {
      var cur = store('noor-tasbih') || { count: 0, target: 33, total: 0 };
      cur.count = 0; store('noor-tasbih', cur); tasbihView();
    });
  }

  /* ---------- khatma ---------- */
  function khatmaView() {
    var st = store('noor-khatma') || { start: dkey(new Date()), days: 30, done: {} };
    var doneCount = Object.keys(st.done).length;
    var pct = Math.round(doneCount / st.days * 100);
    var html = viewBar('الختمة', 'ورد ٣٠ يوم');
    html += '<section class="bx-panel"><h3>تقدّمك</h3>' +
      '<div class="kh-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-soft)">' +
      '<span>' + doneCount + ' من ' + st.days + ' يوم</span><span>' + pct + '%</span></div></section>';
    html += '<div class="kh-grid">' + Array.apply(null, Array(st.days)).map(function (_, i) {
      var d = i + 1;
      return '<button class="kh-cell' + (st.done[d] ? ' done' : '') + '" type="button" data-day="' + d + '">' + d + '</button>';
    }).join('') + '</div>';
    html += '<p class="bx-note">اضغط على اليوم لما تخلص وردك. التقدّم بيتحفظ على جهازك بس.</p>';
    app.innerHTML = html;
    [].forEach.call(document.querySelectorAll('[data-day]'), function (b) {
      b.addEventListener('click', function () {
        var cur = store('noor-khatma') || { start: dkey(new Date()), days: 30, done: {} };
        var d = b.getAttribute('data-day');
        if (cur.done[d]) delete cur.done[d]; else cur.done[d] = true;
        store('noor-khatma', cur);
        khatmaView();
      });
    });
  }

  /* ---------- sources ---------- */
  function sourcesView() {
    var html = viewBar('المصادر', 'مصدر كل محتوى');
    html += '<p class="bx-explainer">كل حاجة في التطبيق جاية من مصدر منشور، ومكتوب هنا. مفيش نص مكتوب من عندنا.</p>';
    html += '<section class="bx-panel"><h3>مواقيت الصلاة</h3><p>من <a href="https://aladhan.com" target="_blank" rel="noopener">Aladhan</a> — طريقة الحساب: الهيئة المصرية العامة للمساحة (method 5). المواقيت بتتحسب لكل مدينة بالإحداثيات.</p></section>';
    html += '<section class="bx-panel"><h3>نص المصحف</h3><p>رسم عثماني من <a href="https://alquran.cloud" target="_blank" rel="noopener">Al Quran Cloud</a> (quran-uthmani).</p></section>';
    html += '<section class="bx-panel"><h3>التلاوات</h3><p>آية بآية من شبكة <a href="https://islamic.network" target="_blank" rel="noopener">Islamic Network</a> — ' +
      DATA.reciters.map(function (r) { return esc(r.name); }).join('، ') + '.</p></section>';
    html += '<section class="bx-panel"><h3>التفسير</h3><p>من <a href="https://quran.com" target="_blank" rel="noopener">Quran.com API</a> — ' +
      DATA.tafsirs.map(function (t) { return esc(t.name); }).join('، ') + '.</p></section>';
    html += '<section class="bx-panel"><h3>الأذكار</h3><p>من «حصن المسلم» عبر <a href="https://www.hisnmuslim.com" target="_blank" rel="noopener">hisnmuslim.com</a>. النص بس، من غير صوت (ملفاتهم بتتقدّم على http ومش بتنفع على موقع https).</p></section>';
    html += '<section class="bx-panel"><h3>الأدعية</h3><p>آيات قرآنية بنص المصحف من Al Quran Cloud، مختارة ومجمّعة حسب الموضوع.</p></section>';
    html += '<section class="bx-panel"><h3>الإذاعة</h3><p>بث مباشر من <a href="https://qurango.net" target="_blank" rel="noopener">Qurango</a>.</p></section>';
    html += '<section class="bx-panel"><h3>اللي مش موجود في النسخة دي</h3><p>صوت الأذان، وقسم «معلومة جديدة» اليومي — مالهمش مصدر متحقَّق أضيفه من غير تخمين.</p></section>';
    app.innerHTML = html;
  }

  /* ---------- theme / install ---------- */
  function themeView() {
    var cur = currentTheme();
    var html = viewBar('شكل التطبيق', 'اختيارك بيتحفظ على جهازك');
    html += '<p class="bx-explainer">أربع أشكال. الاختيار بيتحفظ في المتصفح، والتطبيق مش بيقلب لوحده بالليل.</p>';
    html += '<div class="bx-themes">' + THEMES.map(function (t) {
      return '<button class="bx-theme" type="button" data-theme-pick="' + t.id + '" aria-pressed="' + (t.id === cur) + '">' +
        '<span class="bx-swatch" style="background:' + t.swatch + '"></span><span><b>' + esc(t.name) + '</b><small>' + esc(t.note) + '</small></span></button>';
    }).join('') + '</div>';
    app.innerHTML = html;
  }

  /* ---------- install ---------- */
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function platform() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'desktop';
  }
  function iosBrowserName() {
    var ua = navigator.userAgent || '';
    if (/CriOS/i.test(ua)) return 'chrome';
    if (/FxiOS/i.test(ua)) return 'firefox';
    if (/EdgiOS/i.test(ua)) return 'edge';
    if (/OPiOS|OPR/i.test(ua)) return 'opera';
    return 'safari';
  }
  function svgShare() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8.5 7.5M12 4l3.5 3.5"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/></svg>';
  }
  function svgAddHome() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
  }
  function svgAddBtn() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  }

  function installView() {
    var p = platform(), stand = isStandalone(), canPrompt = !!INSTALL.prompt;
    var html = viewBar('تثبيت التطبيق', 'زي أي تطبيق على الشاشة');

    if (stand) {
      html += '<section class="bx-panel bx-installed"><span class="bx-installed-ico">' + svgAddBtn() + '</span>' +
        '<h3>التطبيق مثبّت على جهازك</h3>' +
        '<p>انت بتستخدم النسخة المثبّتة دلوقتي. تقدر تقفلها من زرار الشاشة الرئيسية زي أي تطبيق تاني.</p></section>';
      app.innerHTML = html;
      return;
    }

    if (p === 'ios') {
      var br = iosBrowserName();
      html += '<section class="bx-panel">';
      if (br !== 'safari') {
        html += '<h3>لازم تفتحه في سفاري</h3><p>التثبيت على الآيفون بيتم من سفاري بس. المتصفح اللي انت فاتح بيه دلوقتي (' +
          (br === 'chrome' ? 'كروم' : br === 'firefox' ? 'فايرفوكس' : br === 'edge' ? 'إيدج' : 'متصفح تاني') +
          ') مش بيعرض خيار «إضافة إلى الشاشة الرئيسية». افتح الرابط ده في سفاري وجرّب تاني.</p>';
      } else {
        html += '<h3>التثبيت على الآيفون من سفاري</h3><p>سفاري مش بيسمح للموقع يثبّت نفسه بزرار. التثبيت بيتم من قائمة المشاركة في سفاري، والخطوات دي بالترتيب:</p>';
      }
      html += '<ol class="bx-ios-steps">' +
        '<li><span class="bx-ios-ico">' + svgShare() + '</span><div><b>دوس على زرار المشاركة</b><span>المربع اللي فيه سهم لفوق، في شريط سفاري تحت (أو فوق على الآيباد).</span></div></li>' +
        '<li><span class="bx-ios-ico">' + svgAddHome() + '</span><div><b>اختار «إضافة إلى الشاشة الرئيسية»</b><span>بتلاقيها في القائمة بعد ما تنزل شوية. اسمها بالإنجليزي «Add to Home Screen».</span></div></li>' +
        '<li><span class="bx-ios-ico">' + svgAddBtn() + '</span><div><b>دوس «إضافة»</b><span>فوق على الشمال. الأيقونة هتظهر على شاشتك باسم «بصمة خير».</span></div></li>' +
        '</ol>';
      html += '<p class="bx-note" style="margin-top:12px">على الآيفون مفيش زرار بيثبّت التطبيق لوحده — دي طريقة سفاري الوحيدة.</p>';
      html += '</section>';
      app.innerHTML = html;
      return;
    }

    // android / desktop chrome
    html += '<section class="bx-panel">';
    if (canPrompt) {
      html += '<h3>التطبيق جاهز يتثبّت</h3><p>دوس الزرار وهيفتح مربع التثبيت بتاع المتصفح. اختار «تثبيت» وخلاص.</p>' +
        '<p><button class="bx-btn" type="button" id="installBtn2">' + ico('down') + ' ثبّت دلوقتي</button></p>';
    } else if (p === 'android') {
      html += '<h3>التثبيت من قائمة المتصفح</h3><p>المتصفح لسه ما عرضش مربع التثبيت. من كروم: دوس على النقط الثلاثة فوق، وبعدين «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</p>';
    } else {
      html += '<h3>التثبيت من المتصفح</h3><p>على الكمبيوتر: دوس على أيقونة التثبيت في شريط العنوان، أو من القائمة اختار «تثبيت بصمة خير».</p>';
    }
    html += '<p class="bx-note" id="installMsg" hidden></p>';
    html += '</section>';

    html += '<section class="bx-panel"><h3>على الأندرويد</h3><ol class="bx-steps">' +
      '<li>افتح الموقع في كروم.</li><li>دوس على النقط الثلاثة فوق.</li><li>اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li></ol></section>';
    html += '<section class="bx-panel"><h3>على الآيفون</h3><ol class="bx-steps">' +
      '<li>افتح الموقع في سفاري (مش كروم).</li><li>دوس على زرار المشاركة.</li><li>اختار «إضافة إلى الشاشة الرئيسية».</li></ol></section>';
    app.innerHTML = html;

    var b = document.getElementById('installBtn2');
    if (b) b.addEventListener('click', function () { doInstall(true); });
  }

  function doInstall(fromPage) {
    if (INSTALL.prompt) {
      var pr = INSTALL.prompt;
      INSTALL.prompt = null;
      pr.prompt();
      pr.userChoice.then(function (res) {
        var msg = document.getElementById('installMsg');
        if (res && res.outcome === 'accepted') {
          INSTALL.installed = true;
          if (msg) { msg.hidden = false; msg.textContent = 'تم التثبيت. هتلاقي الأيقونة على شاشة جهازك.'; }
          setTimeout(function () { if (location.hash.indexOf('install') !== -1) installView(); }, 1200);
        } else {
          if (msg) { msg.hidden = false; msg.textContent = 'المتصفح سألك وانت اخترت الإلغاء. تقدر تجرّب تاني، أو من قائمة المتصفح: «تثبيت التطبيق».'; }
        }
      }).catch(function () {});
      return;
    }
    if (!fromPage) location.hash = '#/install';
  }

  var INSTALL = { prompt: null, installed: false };
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    INSTALL.prompt = e;
    var hb = document.getElementById('installBtn');
    if (hb) hb.classList.add('is-ready');
    if (location.hash.indexOf('install') !== -1) installView();
  });
  window.addEventListener('appinstalled', function () {
    INSTALL.installed = true;
    INSTALL.prompt = null;
    if (location.hash.indexOf('install') !== -1) installView();
  });

  /* ---------- router ---------- */
  function route() {
    var hash = (location.hash || '#/').replace(/^#/, '');
    var parts = hash.split('/').filter(Boolean);
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    nextInfo = null;
    if (!parts.length) return home();
    switch (parts[0]) {
      case 'quran': return parts[1] ? surahView(parseInt(parts[1], 10)) : quranList();
      case 'radio': return radioView();
      case 'adhkar': return parts[1] ? adhkarCategory(parts[1]) : adhkarList();
      case 'duas': return duasView(parts[1] !== undefined ? parseInt(parts[1], 10) : undefined);
      case 'times': return timesView();
      case 'tasbih': return tasbihView();
      case 'khatma': return khatmaView();
      case 'sources': return sourcesView();
      case 'theme': return themeView();
      case 'install': return installView();
      default: return notFound();
    }
  }

  document.addEventListener('click', function (e) {
    var back = e.target.closest('[data-back]');
    if (back) { if (history.length > 1) history.back(); else location.hash = '#/'; return; }
    var pick = e.target.closest('[data-theme-pick]');
    if (pick) { applyTheme(pick.getAttribute('data-theme-pick')); themeView(); }
  });
  window.addEventListener('hashchange', function () {
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    playing = -1;
    route();
    window.scrollTo(0, 0);
  });

  var ib = document.getElementById('installBtn');
  if (ib) {
    ib.hidden = false;
    ib.addEventListener('click', function () { doInstall(false); });
  }

  var qTheme = new URLSearchParams(location.search).get('theme');
  applyTheme(qTheme && THEMES.some(function (t) { return t.id === qTheme; }) ? qTheme : currentTheme());
  route();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
