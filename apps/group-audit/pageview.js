/*
 * Counts one page view of a Group Audit page with GoatCounter (no cookies,
 * nothing stored on the device; see arbeitstyp.de/datenschutz.html, section 7).
 * Sends the page path, the page title and the referring page without query
 * string. Referrers from a Jira site (*.atlassian.net) are reduced to a
 * placeholder, so no customer site name is stored.
 * Runs only on arbeitstyp.de, so local previews are not counted.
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

  function countUrl(loc, title, referrer) {
    var u = new URL('https://arbeitstyp.goatcounter.com/count');
    u.searchParams.set('p', loc.pathname);
    u.searchParams.set('t', title || loc.pathname);
    var r = referrerFor(referrer, loc.hostname);
    if (r) u.searchParams.set('r', r);
    if (loc.search) u.searchParams.set('q', loc.search);
    u.searchParams.set('rnd', String(Date.now()));
    return u.toString();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { referrerFor: referrerFor, countUrl: countUrl };
    return;
  }

  var host = location.hostname;
  if (host !== 'arbeitstyp.de' && host !== 'www.arbeitstyp.de') return;
  try {
    new Image().src = countUrl(location, document.title, document.referrer);
  } catch (e) {}
})();
