/*
 * Counts one view of a Literature Watch page with GoatCounter: the address and
 * the title of the page. No cookies, nothing stored on the device, and not the
 * page the visitor came from (see arbeitstyp.de/datenschutz.html, section 7).
 * Runs only on arbeitstyp.de, so local previews are not counted.
 */
(function () {
  'use strict';
  if (location.hostname !== 'arbeitstyp.de' && location.hostname !== 'www.arbeitstyp.de') return;
  try {
    var u = new URL('https://arbeitstyp.goatcounter.com/count');
    u.searchParams.set('p', location.pathname);
    u.searchParams.set('t', document.title);
    u.searchParams.set('rnd', String(Date.now()));
    new Image().src = u.toString();
  } catch (e) {}
})();
