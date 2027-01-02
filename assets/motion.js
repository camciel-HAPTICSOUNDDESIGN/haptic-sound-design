/* HAPTIC SOUND DESIGN — 動き（メニューの幕・見出し・作品を開く・ページの幕）
   GSAP が読み込めなかったとき・「視差効果を減らす」設定のときは、動きなしで同じ操作ができます。 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, body = doc.body;
  var header = doc.getElementById('site-header');
  if (!header) return;
  root.classList.add('js-motion');

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap;
  var anim = !!G && !reduce;
  if (anim && window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  var IO = 'power4.inOut';

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function go(hash) {
    var t = doc.querySelector(hash);
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 72, behavior: 'instant' });
    if (history.replaceState) history.replaceState(null, '', hash);
  }

  /* ───────── メニューの幕 ───────── */
  var LABELS = { '#top': 'はじめに', '#about': 'レーベルについて', '#design': '音の設計', '#listen': '音楽を聴く', '#read': 'もっと知る', '#contact': 'お問い合わせ' };
  var navLinks = $$('nav a', header);
  var burger = doc.createElement('button');
  burger.type = 'button'; burger.className = 'hsd-burger';
  burger.setAttribute('aria-label', 'メニューを開く'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'hsd-menu');
  burger.innerHTML = '<span></span><span></span>';
  header.appendChild(burger);

  var menu = doc.createElement('nav');
  menu.className = 'hsd-menu'; menu.id = 'hsd-menu'; menu.setAttribute('aria-label', 'サイト内メニュー'); menu.setAttribute('aria-hidden', 'true');
  var onHome = !!doc.getElementById('top');
  function localHash(h) {              /* 「/#design」をトップページ上では「#design」として扱う */
    if (!h) return h;
    if (onHome && h.indexOf('/#') === 0) return h.slice(1);
    return h;
  }
  var items = [{ href: onHome ? '#top' : '/', text: 'Top' }].concat(navLinks.map(function (a) { return { href: localHash(a.getAttribute('href')), text: a.textContent.trim() }; }));
  menu.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#1E2430" d="M0,0 H100 V0 Q50,0 0,0 Z"/></svg><ul>' +
    items.map(function (it) { return '<li><a href="' + it.href + '"><span>' + it.text + '</span><small>' + (LABELS[it.href.replace(/^\//, '')] || (it.href === '/' ? 'はじめに' : (/contact/.test(it.href) ? 'お問い合わせ' : ''))) + '</small></a></li>'; }).join('') + '</ul>';
  header.parentNode.insertBefore(menu, header.nextSibling);
  var mPath = $('path', menu), mLinks = $$('a', menu);
  var M = { closed: 'M0,0 H100 V0 Q50,0 0,0 Z', mid: 'M0,0 H100 V50 Q50,100 0,50 Z', full: 'M0,0 H100 V100 Q50,100 0,100 Z', up: 'M0,0 H100 V0 Q50,-40 0,0 Z' };
  var isOpen = false, busy = false, pending = null;

  function setMenuA11y(o) {
    menu.setAttribute('aria-hidden', o ? 'false' : 'true');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く');
  }
  function openMenu() {
    if (busy || isOpen) return; busy = true; isOpen = true;
    body.classList.add('is-open'); menu.classList.add('is-live'); setMenuA11y(true);
    if (!anim) { mPath.setAttribute('d', M.full); busy = false; mLinks[0].focus(); return; }
    G.timeline({ onComplete: function () { busy = false; if (pending) { var p = pending; pending = null; closeMenu(p); } else { mLinks[0].focus({ preventScroll: true }); } } })
      .set(mPath, { attr: { d: M.closed } })
      .to(mPath, { attr: { d: M.mid }, duration: .45, ease: 'power2.in' })
      .to(mPath, { attr: { d: M.full }, duration: .45, ease: 'power2.out' })
      .fromTo(mLinks, { yPercent: 120 }, { yPercent: 0, duration: .9, ease: 'power4.out', stagger: .07 }, '-=.25');
  }
  function closeMenu(after) {
    if (busy && isOpen) { pending = after || function () {}; return; }
    if (busy || !isOpen) return; busy = true; isOpen = false;
    body.classList.remove('is-open'); setMenuA11y(false);
    function done() { menu.classList.remove('is-live'); busy = false; if (after) after(); }
    if (!anim) { mPath.setAttribute('d', M.closed); done(); return; }
    G.timeline({ onComplete: done })
      .to(mLinks, { yPercent: -120, duration: .5, ease: 'power3.in', stagger: .04 })
      .to(mPath, { attr: { d: M.mid }, duration: .4, ease: 'power2.in' }, '-=.15')
      .to(mPath, { attr: { d: M.up }, duration: .4, ease: 'power2.out' })
      .set(mPath, { attr: { d: M.closed } });
  }
  burger.addEventListener('click', function () { isOpen ? closeMenu() : openMenu(); });
  mLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var h = a.getAttribute('href');
      closeMenu(function () {
        if (h.charAt(0) !== '#') { location.href = h; return; }   /* 別のページへ */
        var t = doc.querySelector(h); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); if (history.replaceState) history.replaceState(null, '', h);
      });
    });
  });

  /* ───────── ページの幕（ヒーローのボタン） ───────── */
  var curtain = doc.createElement('div');
  curtain.className = 'hsd-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="#4A5A78" d="M0,100 H100 V100 Q50,100 0,100 Z"/></svg>';
  body.appendChild(curtain);
  var cPath = $('path', curtain);
  $$('#top a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var h = a.getAttribute('href');
      if (!anim) { go(h); return; }
      G.timeline()
        .set(cPath, { attr: { d: 'M0,100 H100 V100 Q50,100 0,100 Z' } })
        .to(cPath, { attr: { d: 'M0,100 H100 V50 Q50,0 0,50 Z' }, duration: .45, ease: 'power2.in' })
        .to(cPath, { attr: { d: 'M0,100 H100 V0 Q50,0 0,0 Z' }, duration: .35, ease: 'power2.out', onComplete: function () { go(h); } })
        .to(cPath, { attr: { d: 'M0,100 H100 V0 Q50,60 0,0 Z' }, duration: .4, ease: 'power2.in', delay: .1 })
        .to(cPath, { attr: { d: 'M0,100 H100 V100 Q50,100 0,100 Z' }, duration: .4, ease: 'power2.out' });
    });
  });

  /* ───────── 見出しが1行ずつ出る ───────── */
  function splitLines(el) {
    if (el.dataset.hsdSplit) return; el.dataset.hsdSplit = '1';
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(function (p) { return '<span class="hsd-line"><span>' + p + '</span></span>'; }).join('');
  }
  if (anim) {
    var h1 = $('#top h1');
    if (h1) {
      splitLines(h1);
      var heroTl = G.timeline({ delay: .15 });
      window.__hsdHeroTl = heroTl;
      heroTl.from($$('.hsd-line>span', h1), { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: .09 }, 0);
      var bar = h1.nextElementSibling;
      if (bar && bar.getAttribute('aria-hidden') === 'true') heroTl.from(bar, { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: IO }, .3);
    }
    if (window.ScrollTrigger) {
      $$('section h2, footer h2').forEach(function (h) {
        if (h.closest('template') || h.closest('.hsd-detail')) return;
        splitLines(h);
        var eyebrow = h.previousElementSibling && h.previousElementSibling.tagName === 'P' ? h.previousElementSibling : null;
        var tl = G.timeline({ scrollTrigger: { trigger: h, start: 'top 92%', end: 'bottom top', toggleActions: 'play none restart reset' } });  /* 下から入る→再生、上へ戻って入る→もう一度 */
        if (eyebrow) tl.from(eyebrow, { y: 14, opacity: 0, duration: .8, ease: 'power3.out' });
        tl.from($$('.hsd-line>span', h), { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: .07 }, eyebrow ? '<.1' : 0);
      });
    }
  }


  var d02Box = doc.getElementById('design-02');
  /* ───────── 画像の枠（ホバーでズーム・パララックス用） ───────── */
  var FRAME_COPY = ['flex', 'minWidth', 'width', 'aspectRatio', 'borderRadius', 'background', 'alignSelf'];
  function frameIt(img) {
    if (!img || (img.parentElement && img.parentElement.classList.contains('hsd-frame'))) return;
    var f = doc.createElement('span'); f.className = 'hsd-frame';
    FRAME_COPY.forEach(function (k) { if (img.style[k]) f.style[k] = img.style[k]; });
    if (!f.style.width) f.style.width = '100%';
    img.parentNode.insertBefore(f, img); f.appendChild(img);
    if (anim && window.ScrollTrigger) {
      G.fromTo(img, { '--hsd-py': '-5%' }, { '--hsd-py': '5%', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  }
  function frameAll() { $$('#top > img, #design article > img, #listen img').forEach(frameIt); }
  frameAll();
  if (d02Box && window.MutationObserver) new MutationObserver(function () { frameAll(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }).observe(d02Box, { childList: true });

  /* ───────── トップ：画像のフェードインと、説明文の打ち込み表示 ───────── */
  var t0 = Date.now();
  var heroImg = $('#top .hsd-frame') || $('#top > img');
  var heroP = $('#top h1') && $('#top h1').parentNode.querySelector('h1 ~ p');
  if (anim) {
    var heroTl2 = window.__hsdHeroTl || G.timeline();
    if (heroImg) heroTl2.fromTo(heroImg, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out' }, 0);
    /* 下まで見てからトップへ戻ったら、見出しと写真をもう一度（打ち込みは最初の1回だけ） */
    if (window.ScrollTrigger && $('#top')) ScrollTrigger.create({ trigger: '#top', start: 'top top', end: 'bottom 30%', onEnterBack: function () { heroTl2.restart(); } });
    var typeTargets = [];
    if (heroP) typeTargets.push(heroP);
    $$('#about p').forEach(function (p) {
      var nx = p.nextElementSibling;
      if (nx && nx.tagName === 'H2') return;            /* 見出しの上の小さな英字は除く */
      if (p.children.length || p.textContent.trim().length < 20) return;
      typeTargets.push(p);
    });
    ['#design > h2 + p', '#listen h2 + p', '#form-area h2 + p'].forEach(function (sel) { var p = $(sel); if (p && !p.children.length) typeTargets.push(p); });
    typeTargets.forEach(function (p) { typeIn(p); });
  }
  function typeIn(el, extra) {
    var full = el.textContent.trim();
    el.setAttribute('aria-label', full);
    el.classList.add('hsd-type');
    el.innerHTML = '<span class="hsd-type__ghost" aria-hidden="true"></span><span class="hsd-type__live" aria-hidden="true"><span class="hsd-type__txt"></span><span class="hsd-caret"></span></span>';
    $('.hsd-type__ghost', el).textContent = full;
    var txt = $('.hsd-type__txt', el), caret = $('.hsd-caret', el), chars = Array.from(full), n = 0, started = false;
    function tick() {
      n++; txt.textContent = chars.slice(0, n).join('');
      if (n < chars.length) { var c = chars[n - 1]; setTimeout(tick, /[、。，．]/.test(c) ? 90 : 18); }
      else caret.classList.add('is-done');
    }
    function start() {
      if (started) return; started = true;
      /* ページを開いた直後なら、見出しが出終わるのを少し待つ。スクロールで出てきたときも、見出しのあとに始める */
      var wait = Math.max(450, 900 - (Date.now() - t0)) + (extra || 0);
      setTimeout(tick, wait);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); start(); } });
      }, { threshold: 0.35 });
      io.observe(el);
    } else { start(); }
  }

  /* ───────── 音の設計のカード：画像と文章が順に出る ───────── */
  function animateCard(art) {
    if (!anim || !window.ScrollTrigger || art.dataset.hsdCard) return;
    art.dataset.hsdCard = '1';
    var frame = $('.hsd-frame', art) || $('img', art);
    var box = frame && frame.nextElementSibling;
    var tl = G.timeline({ scrollTrigger: { trigger: art, start: 'top 92%', end: 'bottom top', toggleActions: 'play none restart reset' } });
    if (frame) {
      /* 枠は動かさず、その場でフェードイン。中の画像だけ少し大きい状態から戻す（上にすき間が出ない） */
      var fimg = $('img', frame);
      tl.fromTo(frame, { opacity: 0 }, { opacity: 1, duration: .7, ease: 'power2.out' });
      if (fimg) tl.fromTo(fimg, { '--hsd-s': 1.3 }, { '--hsd-s': 1.14, duration: 1.2, ease: 'power3.out', clearProps: '--hsd-s' }, '<');
    }
    if (!box) return;
    var queue = 0;  /* 段落が2つ以上あるときは、前の段落を打ち終えてから次を打つ */
    Array.prototype.forEach.call(box.children, function (el) {
      if (el.tagName === 'H3') {
        splitLines(el);
        tl.from($$('.hsd-line>span', el), { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .08 }, '-=.7');
      } else if (el.tagName === 'P' && !el.children.length && el.textContent.trim().length > 20) {
        typeIn(el, queue);
        queue += Array.from(el.textContent.trim()).length * 21 + 150;
      } else if (el.tagName === 'UL') {
        tl.from(el.children, { opacity: 0, y: 12, duration: .6, ease: 'power2.out', stagger: .06 }, '-=.4');
      } else {
        tl.from(el, { opacity: 0, y: 10, duration: .6, ease: 'power2.out' }, '-=.6');
      }
    });
  }
  $$('#design article').forEach(animateCard);
  if (d02Box && window.MutationObserver) new MutationObserver(function () { delete d02Box.dataset.hsdCard; animateCard(d02Box); }).observe(d02Box, { childList: true });

  /* ───────── 背景（色のにじみ・布の質感）を手前より速くスクロール ───────── */
  if (anim && window.ScrollTrigger) {
    var wrap = header.parentNode;
    var bg = doc.createElement('div'); bg.className = 'hsd-bg'; bg.setAttribute('aria-hidden', 'true');
    var ORBS = [['#6B5BD6', '62%', '-6%'], ['#3E8ED0', '-12%', '14%'], ['#49A889', '70%', '34%'], ['#D9B44A', '-8%', '56%'], ['#D9774A', '64%', '78%']];
    ORBS.forEach(function (o) { var d = doc.createElement('span'); d.className = 'hsd-orb'; d.style.background = 'radial-gradient(circle, ' + o[0] + ' 0%, transparent 68%)'; d.style.left = o[1]; d.style.top = o[2]; bg.appendChild(d); });
    wrap.insertBefore(bg, wrap.firstChild);
    $$('.hsd-orb', bg).forEach(function (d, i) {
      var k = [.8, .6, .9, .65, .75][i];
      G.to(d, { y: function () { return -(doc.documentElement.scrollHeight - innerHeight) * k; }, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true, invalidateOnRefresh: true } });
    });
    /* 布の質感：スクロール量と同じだけさらに上へ流す（1000px スクロールで 2000px 動く）。
       背景を描き直さず、質感の層の位置だけを動かすので、スマホでもなめらか */
    root.classList.add('hsd-tex-on');
    var TILE = 480, layers = [], fixedLayer;
    fixedLayer = doc.createElement('span'); fixedLayer.className = 'hsd-tex hsd-tex--fixed hsd-tex--paper'; fixedLayer.setAttribute('aria-hidden', 'true');
    wrap.insertBefore(fixedLayer, wrap.firstChild);
    function addLayer(host, kind) {
      if (!host || host.querySelector(':scope > .hsd-tex')) return;
      host.classList.add('hsd-tex-host');
      var l = doc.createElement('span'); l.className = 'hsd-tex hsd-tex--' + kind; l.setAttribute('aria-hidden', 'true');
      host.insertBefore(l, host.firstChild); layers.push(l);
    }
    $$('#about, #contact, #design article, #form-card, body > div > footer, #read a[target="_blank"]').forEach(function (h) { addLayer(h, 'white'); });
    addLayer(doc.getElementById('listen'), 'navy');
    var ticking = false;
    function bgMove() {
      ticking = false;
      var y = window.pageYOffset;
      fixedLayer.style.transform = 'translate3d(0,' + (-((y * 2) % TILE)).toFixed(1) + 'px,0)';
      var t = 'translate3d(0,' + (-(y % TILE)).toFixed(1) + 'px,0)';
      for (var i = 0; i < layers.length; i++) layers[i].style.transform = t;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(bgMove); } }, { passive: true });
    bgMove();
  }

  /* ───────── 作品を開く ───────── */
  var detail = doc.createElement('div');
  detail.className = 'hsd-detail'; detail.setAttribute('role', 'dialog'); detail.setAttribute('aria-modal', 'true'); detail.setAttribute('aria-hidden', 'true'); detail.setAttribute('aria-label', '作品の詳細');
  detail.innerHTML = '<div class="hsd-detail__inner"><div class="hsd-detail__slot"></div><div class="hsd-detail__text"></div></div>';
  body.appendChild(detail);
  var slot = $('.hsd-detail__slot', detail), textBox = $('.hsd-detail__text', detail);
  var current = null, fly = null;

  function openable(img) { return img.closest('#design article') || img.closest('#listen'); }
  function contentFor(img) {
    var art = img.closest('#design article');
    var node = (img.parentElement && img.parentElement.classList.contains('hsd-frame')) ? img.parentElement : img;
    var src = art ? node.nextElementSibling : ($('#listen img') === img ? node.previousElementSibling : null);
    if (!src) return '';
    var c = src.cloneNode(true);
    $$('[id]', c).forEach(function (n) { n.removeAttribute('id'); });
    $$('.hsd-line', c).forEach(function (n) { n.outerHTML = n.firstChild.innerHTML; });
    $$('.hsd-type', c).forEach(function (n) { n.textContent = n.getAttribute('aria-label'); n.classList.remove('hsd-type'); n.removeAttribute('aria-label'); });
    $$('[style*="opacity"], [style*="transform"]', c).forEach(function (n) { n.style.opacity = ''; n.style.transform = ''; n.style.translate = ''; });
    return c.innerHTML;
  }
  function mark(img) {
    if (img.dataset.hsdOpen) return; img.dataset.hsdOpen = '1';
    img.classList.add('hsd-open'); img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button');
    img.setAttribute('aria-label', (img.alt || '画像') + '（押すと詳しく開きます）');
  }
  function markAll() { $$('#design article img, #listen img').forEach(mark); }
  markAll();
  var d02 = doc.getElementById('design-02');
  if (d02 && window.MutationObserver) new MutationObserver(markAll).observe(d02, { childList: true });

  function r(el) { var f = el.parentElement && el.parentElement.classList.contains('hsd-frame') ? el.parentElement : el; return f.getBoundingClientRect(); }
  function place(el, b) { el.style.left = b.left + 'px'; el.style.top = b.top + 'px'; el.style.width = b.width + 'px'; el.style.height = b.height + 'px'; }
  function lockScroll(on) { root.style.overflow = on ? 'hidden' : ''; }

  function openDetail(img) {
    if (current || fly) return;
    if (isOpen) return;
    current = img;
    slot.style.aspectRatio = (img.getAttribute('width') && img.getAttribute('height')) ? (img.getAttribute('width') + ' / ' + img.getAttribute('height')) : '1 / 1';
    slot.innerHTML = '';
    textBox.innerHTML = contentFor(img) + '<button type="button" class="hsd-detail__close">← もどる</button>';
    var texts = $$(':scope > *', textBox);
    $('.hsd-detail__close', textBox).addEventListener('click', closeDetail);
    detail.scrollTop = 0; detail.classList.add('is-live'); detail.setAttribute('aria-hidden', 'false');
    body.classList.add('is-detail'); lockScroll(true);
    var from = r(img), to = r(slot);
    fly = img.cloneNode(); fly.removeAttribute('style'); fly.removeAttribute('loading'); fly.className = 'hsd-fly'; fly.alt = '';
    place(fly, from); body.appendChild(fly); img.style.visibility = 'hidden';
    function settle() {
      var still = fly.cloneNode(); still.className = ''; still.removeAttribute('style'); still.alt = img.alt;
      slot.appendChild(still); fly.remove(); fly = null;
      $('.hsd-detail__close', textBox).focus({ preventScroll: true });
    }
    if (!anim) { texts.forEach(function (t) { t.style.opacity = 1; }); settle(); return; }
    G.set(detail, { backgroundColor: 'rgba(244,242,236,0)' });
    G.timeline({ onComplete: settle })
      .to(detail, { backgroundColor: 'rgba(244,242,236,1)', duration: .6, ease: 'power2.out' }, 0)
      .to(fly, { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: 8, duration: 1.05, ease: IO }, 0)
      .fromTo(texts, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .07 }, '-=.35');
  }
  function closeDetail() {
    if (!current || fly) return;
    var img = current, still = $('img', slot); if (!still) return;
    var texts = $$(':scope > *', textBox);
    var from = r(still), to = r(img);
    fly = still.cloneNode(); fly.className = 'hsd-fly'; fly.alt = ''; place(fly, from); body.appendChild(fly); slot.innerHTML = '';
    function done() {
      img.style.visibility = ''; fly.remove(); fly = null;
      detail.classList.remove('is-live'); detail.setAttribute('aria-hidden', 'true'); body.classList.remove('is-detail'); lockScroll(false);
      textBox.innerHTML = ''; img.focus({ preventScroll: true }); current = null;
    }
    if (!anim) { done(); return; }
    G.timeline({ onComplete: done })
      .to(texts, { opacity: 0, y: -12, duration: .35, ease: 'power2.in', stagger: .03 })
      .to(fly, { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: 6, duration: .9, ease: IO }, '-=.1')
      .to(detail, { backgroundColor: 'rgba(244,242,236,0)', duration: .5, ease: 'power2.in' }, '<.3');
  }
  doc.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('img.hsd-open');
    if (img && openable(img) && !detail.contains(img)) { e.preventDefault(); openDetail(img); }
  });
  doc.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('hsd-open') && !detail.contains(t)) { e.preventDefault(); openDetail(t); return; }
    if (e.key !== 'Escape') return;
    if (current) closeDetail(); else if (isOpen) closeMenu(function () { burger.focus(); });
  });
})();
