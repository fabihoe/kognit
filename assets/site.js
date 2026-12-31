/*
 * arbeitstyp.de: menu, table of contents, copy buttons, large pictures, videos, and counting.
 * Every page can be read and used without this script.
 *
 * Counting (GoatCounter, no cookies, nothing stored on the device; see datenschutz.html, section 7):
 *   Group Audit, Group Export   page views with the referring page, without its query string.
 *                               Jira sites (*.atlassian.net) are reduced to a placeholder.
 *   Literature Watch            page views without the referring page; not on the privacy policy and the agreement.
 *   Start page and overviews    page views without the referring page.
 *   All pages                   clicks on the links to the stores, and the first start of a video.
 * Runs only on arbeitstyp.de, so previews are not counted.
 */
(function () {
  'use strict';

  function referrerFor(referrer, ownHost) {
    if (!referrer) return '';
    var ref;
    try { ref = new URL(referrer); } catch (e) { return ''; }
    if (ref.protocol !== 'https:' && ref.protocol !== 'http:') return '';
    if (ref.hostname === ownHost || ref.hostname === 'www.' + ownHost || 'www.' + ref.hostname === ownHost) return '';
    if (/(^|\.)atlassian\.net$/.test(ref.hostname)) return 'https://jira-site.atlassian.net/';
    return ref.origin + ref.pathname;
  }

  /** What is sent for a page view, or null if this page is not counted. */
  function viewOf(loc, title, referrer) {
    var path = loc.pathname;
    if (/^\/apps\/(group-audit|group-export)\//.test(path)) {
      var v = { p: path, t: title || path }, r = referrerFor(referrer, loc.hostname);
      if (r) v.r = r;
      if (loc.search) v.q = loc.search;
      return v;
    }
    if (/^\/apps\/literature-watch\//.test(path) && !/\/(privacy\.html|dpa\/)/.test(path)) return { p: path, t: title };
    if (/^\/(de\/|apps\/|guides\/)?$/.test(path)) return { p: path, t: title };
    return null;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { referrerFor: referrerFor, viewOf: viewOf }; return; }

  var live = /^(www\.)?arbeitstyp\.de$/.test(location.hostname);
  function count(params) {
    if (!live || !params) return;
    try {
      var u = new URL('https://arbeitstyp.goatcounter.com/count');
      Object.keys(params).forEach(function (k) { u.searchParams.set(k, params[k]); });
      u.searchParams.set('rnd', String(Date.now()));
      new Image().src = u.toString();
    } catch (e) {}
  }
  function countName(name) { count({ p: '/' + name, t: name }); }

  count(viewOf(location, document.title, document.referrer));

  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var lang = document.documentElement.lang;
  var words = {
    en: ['Copy', 'Copied', 'Enlarge the picture', 'Close'], de: ['Kopieren', 'Kopiert', 'Bild vergrößern', 'Schließen'],
    es: ['Copiar', 'Copiado', 'Ampliar la imagen', 'Cerrar'], 'pt-BR': ['Copiar', 'Copiado', 'Ampliar a imagem', 'Fechar'],
    it: ['Copia', 'Copiato', 'Ingrandisci l’immagine', 'Chiudi'], fr: ['Copier', 'Copié', 'Agrandir l’image', 'Fermer'],
    ja: ['コピー', 'コピーしました', '画像を拡大', '閉じる']
  }[lang] || ['Copy', 'Copied', 'Enlarge the picture', 'Close'];

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-track]');
    if (a) countName(a.getAttribute('data-track'));
    all('details.menu[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    all('details.menu[open]').forEach(function (d) { d.open = false; d.querySelector('summary').focus(); });
  });
  all('details.menu').forEach(function (d) {
    d.addEventListener('focusout', function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
  });
  all('.toc-small a').forEach(function (a) { a.addEventListener('click', function () { a.closest('details').open = false; }); });

  // The menu of an app can be wider than a phone: bring the current page into view.
  var here = document.querySelector('.bar nav a[aria-current]');
  if (here && here.parentNode.scrollWidth > here.parentNode.clientWidth) here.parentNode.scrollLeft = here.offsetLeft - here.parentNode.offsetLeft - 40;

  // Table of contents: mark the part that is being read.
  var links = all('.toc a'), heads = links.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
  if (links.length && heads.every(Boolean)) {
    var waiting = false, current = -1;
    var mark = function () {
      waiting = false;
      var at = -1;
      for (var i = 0; i < heads.length; i++) if (heads[i].getBoundingClientRect().top < 140) at = i;
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
        for (i = at + 1; i < heads.length; i++) if (heads[i].getBoundingClientRect().top < innerHeight) at = i;
      }
      if (at === current) return;
      if (current >= 0) links[current].removeAttribute('aria-current');
      if (at >= 0) {
        links[at].setAttribute('aria-current', 'true');
        var box = links[at].closest('.toc'), top = links[at].offsetTop;
        if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 60) box.scrollTop = top - box.clientHeight / 2;
      }
      current = at;
    };
    addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  // Tables and code that are wider than the screen can be scrolled with the keyboard, too.
  all('.tablewrap, pre').forEach(function (t) { if (t.scrollWidth > t.clientWidth + 1) t.tabIndex = 0; });

  all('pre').forEach(function (pre) {
    if (!navigator.clipboard || pre.classList.contains('address')) return;
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'code'; b.className = 'copy'; b.type = 'button'; b.textContent = words[0];
    pre.parentNode.insertBefore(box, pre); box.appendChild(pre); box.appendChild(b);
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(pre.textContent.replace(/\s+$/, '')).then(function () {
        b.textContent = words[1];
        setTimeout(function () { b.textContent = words[0]; }, 1600);
      }, function () {});
    });
  });

  // A click on a screenshot shows it as large as the window allows.
  var big;
  all('.shot img, .doc figure:not(.video) img').forEach(function (img) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'zoom'; b.setAttribute('aria-label', words[2] + ': ' + img.alt);
    img.parentNode.insertBefore(b, img); b.appendChild(img);
    b.addEventListener('click', function () {
      if (!big) {
        big = document.createElement('dialog');
        big.className = 'big';
        big.innerHTML = '<img alt=""><button type="button"></button>';
        big.lastChild.textContent = words[3];
        big.addEventListener('click', function () { big.close(); });
        document.body.appendChild(big);
      }
      big.firstChild.src = img.currentSrc || img.src;
      big.firstChild.alt = img.alt;
      big.showModal();
    });
  });

  // The picture of a video is its start button; nothing is loaded before. Without this
  // script the video has the controls of the browser.
  all('video[data-play]').forEach(function (v) {
    var b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'play'; s.textContent = v.getAttribute('data-play');
    b.appendChild(s);
    v.controls = false;
    v.parentNode.appendChild(b);
    b.addEventListener('click', function () {
      v.parentNode.removeChild(b);
      v.controls = true;
      v.focus();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      countName(v.getAttribute('data-track'));
    });
  });
})();
