/*
 * The working examples on the start page and on the pages of the apps. All companies, people and publications are
 * invented. What the examples answer is what the apps answer for the same data.
 *
 * Every example is a function that returns its HTML. The builder calls it for the first state, so the page is
 * complete without this script; in the browser the same functions draw every later state.
 */
(function () {
  'use strict';

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var num = function (x, lang) {
    var s = Math.abs(x) < 0.005 ? 0 : x;
    return s.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  /* ---------- Goal Seek ---------- */

  var GS = {
    en: { rows: ['Units sold', 'Price', 'Variable cost per unit', 'Fixed costs', 'Profit'], title: 'Goal Seek', set: 'Set cell', to: 'To value', by: 'By changing cell', run: 'Seek goal', val: 'New value in {v}', was: 'before: {o}', ok: 'Goal reached', okText: 'B5 now shows {y} (goal: {g}).', keep: 'Keep solution', undo: 'Undo', kept: 'Kept. {v} stays as it is now.', back: 'The original content of {v} is back.', no: 'No solution found', noText: 'B5 did not reach {g} for any tested value of {v}.', idle: 'Change a number in the sheet, or the goal, and seek again.', same: 'Already at the goal', sameText: 'B5 already equals {g}. Nothing was changed.', cell: 'cell' },
    de: { rows: ['Verkaufte Stückzahl', 'Preis', 'Variable Kosten je Stück', 'Fixkosten', 'Gewinn'], title: 'Zielwertsuche', set: 'Zielzelle', to: 'Zielwert', by: 'Veränderbare Zelle', run: 'Ziel suchen', val: 'Neuer Wert in {v}', was: 'vorher: {o}', ok: 'Ziel erreicht', okText: 'B5 ergibt jetzt {y} (Ziel: {g}).', keep: 'Übernehmen', undo: 'Rückgängig', kept: 'Übernommen. {v} bleibt, wie es jetzt ist.', back: 'In {v} steht wieder der ursprüngliche Inhalt.', no: 'Keine Lösung gefunden', noText: 'B5 hat {g} mit keinem getesteten Wert von {v} erreicht.', idle: 'Ändere eine Zahl in der Tabelle oder den Zielwert und suche noch einmal.', same: 'Ziel schon erreicht', sameText: 'B5 entspricht schon {g}. Es wurde nichts geändert.', cell: 'Zelle' }
  };
  var profit = function (b) { return b[0] * (b[1] - b[2]) - b[3]; };

  /** Secant method, like the add-on: a few recalculations are enough. Returns the values it tries. */
  function seek(b, goal, i) {
    var f = function (x) { var c = b.slice(); c[i] = x; return profit(c) - goal; };
    var x0 = b[i], y0 = f(x0), x1 = x0 ? x0 * 1.1 : 1, tries = [];
    for (var k = 0; k < 40; k++) {
      var y1 = f(x1);
      tries.push(x1);
      if (Math.abs(y1) < 1e-9) return { x: x1, tries: tries };
      if (y1 === y0) return { tries: tries };
      var x2 = x1 - y1 * (x1 - x0) / (y1 - y0);
      x0 = x1; y0 = y1; x1 = x2;
      if (!isFinite(x1)) return { tries: tries };
    }
    return { x: x1, tries: tries };
  }

  function goalSeek(s, lang) {
    var t = GS[lang], y = profit(s.b);
    var fill = function (text, o) { return text.replace(/\{(\w)\}/g, function (m, k) { return o[k]; }); };
    var v = 'B' + (s.i + 1), res;
    if (s.state === 'ok') {
      res = '<p class="lab">' + fill(t.val, { v: v }) + '</p><p class="big-v">' + num(s.b[s.i], lang) + '</p><p class="lab">' + fill(t.was, { o: num(s.old, lang) }) +
        '</p><p><span class="ok">' + t.ok + '.</span> ' + fill(t.okText, { y: num(y, lang), g: s.goalText }) + '</p><div class="row"><button type="button" class="btn" data-do="keep">' + t.keep + '</button><button type="button" class="btn plain" data-do="undo">' + t.undo + '</button></div>';
    } else if (s.state === 'no') res = '<p class="no">' + t.no + '</p><p>' + fill(t.noText, { g: s.goalText, v: v }) + '</p>';
    else if (s.state === 'same') res = '<p class="ok">' + t.same + '</p><p>' + fill(t.sameText, { g: s.goalText }) + '</p>';
    else if (s.state === 'kept') res = '<p>' + fill(t.kept, { v: v }) + '</p><p class="lab">' + t.idle + '</p>';
    else if (s.state === 'back') res = '<p>' + fill(t.back, { v: v }) + '</p><p class="lab">' + t.idle + '</p>';
    else res = '<p class="lab">' + t.idle + '</p>';
    var rows = t.rows.map(function (name, k) {
      var cell = k < 4
        ? '<td class="v' + (k === s.i ? ' hit' : '') + '"><input inputmode="decimal" autocomplete="off" data-k="' + k + '" aria-label="' + esc(name) + ', ' + t.cell + ' B' + (k + 1) + '" value="' + num(s.b[k], lang).replace(/([.,])00$/, k === 0 ? '' : '$100') + '"></td>'
        : '<td class="out' + (y < -0.005 ? ' minus' : '') + '">' + num(y, lang).replace('-', '−') + '</td>';
      return '<tr><th scope="row">' + (k + 1) + '</th><td>' + name + '</td>' + cell + '</tr>';
    }).join('');
    return '<div class="d-gs"><div><div class="d-fx"><b>B5</b><i>fx</i><code>=B1*(B2-B3)-B4</code></div><table class="cells"><colgroup><col><col><col></colgroup><thead><tr><td class="corner"></td><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>' + rows + [6, 7, 8].map(function (n) { return '<tr class="rest" aria-hidden="true"><th>' + n + '</th><td></td><td></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<form class="d-side" autocomplete="off"><p class="dh">' + t.title + '</p><label>' + t.set + '<span class="box">B5</span></label><label>' + t.to + '<input name="goal" inputmode="decimal" value="' + esc(s.goalText) + '"></label><label>' + t.by + '<span class="sel"><select name="cell">' +
      t.rows.slice(0, 4).map(function (name, k) { return '<option value="' + k + '"' + (k === s.i ? ' selected' : '') + '>B' + (k + 1) + ' · ' + name + '</option>'; }).join('') +
      '</select></span></label><button class="btn">' + t.run + '</button><div class="d-res" aria-live="polite">' + res + '</div></form></div>';
  }
  var gsStart = function () { return { b: [400, 49, 31, 9000], i: 1, goalText: '0', state: '' }; };

  function runGoalSeek(box, lang) {
    var s = gsStart(), busy = 0, touched = false;
    var parse = function (v) {
      v = v.replace(/[\s'’]/g, '').replace('−', '-');
      v = lang === 'de' ? v.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.') : v.replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.');
      return /^-?\d*\.?\d+$|^-?\d+\.$/.test(v) ? parseFloat(v) : NaN;
    };
    var draw = function (focus) {
      box.innerHTML = goalSeek(s, lang);
      if (focus) { var f = box.querySelector(focus); if (f) f.focus(); }
    };
    var read = function () {
      s.goalText = box.querySelector('[name="goal"]').value.trim() || '0';
      s.i = Number(box.querySelector('[name="cell"]').value);
      box.querySelectorAll('.cells input').forEach(function (e) { var x = parse(e.value); if (!isNaN(x)) s.b[e.getAttribute('data-k')] = x; });
    };
    var go = function (own) {
      read();
      var goal = parse(s.goalText);
      if (isNaN(goal)) { goal = 0; s.goalText = '0'; }
      if (Math.abs(profit(s.b) - goal) < 0.005) { s.state = 'same'; draw(own && '.d-side .btn'); return; }
      var r = seek(s.b, goal, s.i);
      s.old = s.b[s.i];
      if (r.x === undefined) { s.state = 'no'; draw(own && '.d-side .btn'); return; }
      var end = function () { s.b[s.i] = r.x; s.state = 'ok'; draw(own && '[data-do="keep"]'); };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { end(); return; }
      // Show the values that are tried, one after the other.
      var steps = r.tries.slice(0, 3), run = ++busy;
      var step = function () {
        if (run !== busy) return;
        if (!steps.length) { end(); return; }
        s.b[s.i] = steps.shift(); s.state = ''; draw();
        setTimeout(step, 230);
      };
      step();
    };
    box.addEventListener('submit', function (e) { e.preventDefault(); touched = true; go(true); });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-do');
      if (d === 'keep') { s.state = 'kept'; draw('.d-side .btn'); }
      if (d === 'undo') { s.b[s.i] = s.old; s.state = 'back'; draw('.d-side .btn'); }
    });
    box.addEventListener('input', function () { touched = true; busy++; });
    box.addEventListener('focusin', function () { touched = true; });
    box.addEventListener('change', function (e) {
      read(); s.state = '';
      var next = e.target.getAttribute('data-k') ? '[data-k="' + e.target.getAttribute('data-k') + '"]' : '[name="' + e.target.name + '"]';
      // The next field may have the focus already: let it, then draw.
      setTimeout(function () {
        var a = document.activeElement, sel = box.contains(a) && a !== document.body ? (a.getAttribute('data-k') ? '[data-k="' + a.getAttribute('data-k') + '"]' : a.name ? '[name="' + a.name + '"]' : a.classList.contains('btn') ? '.d-side .btn' : '') : '';
        if (!busyClick) draw(sel || (e.target.tagName === 'SELECT' ? next : ''));
      }, 0);
    });
    var busyClick = false;
    box.addEventListener('pointerdown', function (e) { busyClick = !!e.target.closest('button'); setTimeout(function () { busyClick = false; }, 400); });
    // Once by itself, when it comes into view.
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        setTimeout(function () { if (!touched) go(false); }, 900);
      }, { threshold: 0.6 });
      io.observe(box);
    }
  }

  /* ---------- Group Audit ---------- */

  var ID = 'membersOf("id:00000022-5a1c-4b7e-9d2f-000000174218")';
  var GA = [
    { name: 'finance-team', to: 'finance-emea', places: 44, members: 46, off: 4, areas: [['Filters', 15], ['Space roles', 12], ['Permission schemes', 4], ['Workflows', 2], ['Custom fields', 2], ['Boards', 2], ['Service queues, request types', 2], ['Dashboards', 2], ['App access', 1], ['Work item security', 1], ['Notification schemes', 1]],
      rename: [['10', 'settings in 9 places stop the rename', 1], ['1', 'place to fix or test afterwards'], ['34', 'places follow by themselves'], ['3', 'places to check by hand']],
      first: ['First step: change the filter “Everything but finance” (owner: Ravi Kumar).', 'assignee not in <mark>membersOf("finance-team")</mark> AND project = PROC', 'assignee not in <mark>' + ID + '</mark> AND project = PROC'],
      remove: [['44', 'places to change first', 1], ['16', 'of them depend on the group'], ['33', 'give it something (5 do both)'], ['1', 'place where nobody is left', 1], ['8', 'places to check by hand']],
      say: ['After the deletion, nobody could open what only this group can see. The plan names that place first.'] },
    { name: 'contractors', to: 'external-staff', places: 37, members: 87, off: 41, areas: [['Space roles', 35], ['Permission schemes', 1], ['App access', 1]],
      rename: [['37', 'places follow by themselves'], ['3', 'places to check by hand']],
      say2: ['Nothing stops the new name “external-staff”.'],
      remove: [['37', 'places to change first', 1], ['37', 'of them give it something'], ['8', 'places to check by hand']],
      say: ['41 of the 87 members are deactivated accounts that are still in the group.'] },
    { name: 'release-managers', to: 'release-leads', places: 27, members: 5, off: 0, areas: [['Workflows', 26], ['Permission schemes', 1]],
      rename: [['27', 'places follow by themselves'], ['3', 'places to check by hand']],
      say2: ['Nothing stops the new name “release-leads”.'],
      remove: [['27', 'places to change first', 1], ['26', 'of them depend on the group'], ['1', 'gives it something'], ['8', 'places to check by hand']],
      say: ['26 workflows ask whether somebody is in this group. Put another group there before you delete it.'] },
    { name: 'old-ops', places: 0, areas: [],
      say2: ['A new name changes nothing that the scan can see.'],
      say: ['“No usages found” does not mean that you can delete the group. Some places cannot be read by any app.', 'The safe way: save the members as CSV, take them out of the group, and wait two weeks. If nobody misses anything, delete the group.'] }
  ];

  function groupAudit(s) {
    var g = GA[s.g], max = g.areas.length ? g.areas[0][1] : 1, ren = s.tab === 'rename';
    var sums = (ren ? g.rename : g.remove) || [], say = (ren ? g.say2 : g.say) || [];
    var pick = GA.map(function (x, i) { return '<li><button type="button" data-g="' + i + '" aria-pressed="' + (i === s.g) + '">' + x.name + '</button></li>'; }).join('');
    var use = g.places
      ? '<p class="dh">' + g.places + ' places use ' + g.name + '</p><p class="lab">' + g.members + ' members' + (g.off ? ', ' + g.off + ' of them deactivated' : ', all active') + '</p><ul class="bars">' +
        g.areas.map(function (a) { return '<li><span>' + a[0] + '</span><i style="--n:' + Math.round(a[1] / max * 100) + '"></i><b>' + a[1] + '</b></li>'; }).join('') + '</ul>'
      : '<p class="dh">No usages found for ' + g.name + '</p><p class="lab">Checked: 139 spaces, 13 schemes, 31 workflows, 659 filters and 28 boards</p>';
    var plan = '<div class="seg"><button type="button" data-tab="rename" aria-pressed="' + ren + '">Rename it</button><button type="button" data-tab="remove" aria-pressed="' + !ren + '">Delete it</button></div>' +
      (g.to && ren ? '<p class="lab" style="margin-top:12px">New name: ' + g.to + '</p>' : '') +
      (sums.length ? '<ul class="sums">' + sums.map(function (x) { return '<li' + (x[2] ? ' class="stop"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' : '') +
      (ren && g.first ? '<div class="jql"><p><b>' + g.first[0] + '</b></p><p>JQL now <code>' + g.first[1] + '</code></p><p>JQL to paste <code>' + g.first[2] + '</code></p></div>' : '') +
      say.map(function (x) { return '<p class="say">' + x + '</p>'; }).join('');
    return '<div class="d-ga"><div class="d-pick"><span class="lab">Group</span><ul>' + pick + '</ul></div><div class="d-use" aria-live="polite">' + use + '</div><div class="d-plan">' + plan + '</div></div>';
  }
  var gaStart = function () { return { g: 0, tab: 'rename' }; };
  function runGroupAudit(box) {
    var s = gaStart();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var g = b.getAttribute('data-g'), tab = b.getAttribute('data-tab');
      if (g !== null) s.g = Number(g);
      if (tab) s.tab = tab;
      box.innerHTML = groupAudit(s);
      box.querySelector(g !== null ? '[data-g="' + g + '"]' : '[data-tab="' + tab + '"]').focus();
    });
  }

  /* ---------- Group Export ---------- */

  // name, members, active, deactivated, apps, note
  var GE = [
    ['atlassian-addons-admin', 8, 0, 0, 8, 'By Atlassian'], ['confluence-users-acme', 123, 120, 0, 3, 'By Atlassian'], ['contractors-2023', 4, 0, 4, 0, 'Only deactivated users'],
    ['controlling', 3, 2, 1, 0, 'Same members as finance-approvers'], ['customer-success', 10, 9, 1, 0], ['design', 8, 6, 2, 0], ['eng-backend', 24, 21, 3, 0], ['eng-frontend', 17, 15, 2, 0], ['eng-mobile', 11, 10, 1, 0]
  ];
  var GE_EMPTY = ['interns-2024', 'migration-2024', 'project-atlas-2023', 'test-group-please-ignore', 'system-administrators'].map(function (n) { return [n, 0, 0, 0, 0, n === 'system-administrators' ? 'Empty · By Atlassian' : 'Empty']; });
  var GE_SAME = [['controlling', 3, 2, 1, 0, 'Same members as finance-approvers'], ['finance-approvers', 3, 2, 1, 0, 'Same members as controlling'], ['sales-dach', 7, 7, 0, 0, 'Same members as sales-dach-approvers'], ['sales-dach-approvers', 7, 7, 0, 0, 'Same members as sales-dach']];
  var PEOPLE = [['Aisha Brandt', 0], ['Arjun Azizi', 1], ['Chloé Lindqvist', 1], ['Diego Moreau', 1], ['Elias Khan', 1], ['Lucas Carter', 0], ['Noah Weiss', 1], ['Oscar Vargas', 1]]; // the members of design
  var FILTERS = [['all', 'All', 48], ['empty', 'Empty', 5], ['off', 'Only deactivated', 1], ['same', 'Same members', 4]];

  function groupExport(s) {
    if (s.open) {
      return '<div class="d-ge"><div class="tools"><div class="seg"><button type="button" data-back="1">All groups</button><button type="button" aria-pressed="true">design</button></div></div><div class="rows"><table><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead><tbody>' +
        PEOPLE.map(function (p) { return '<tr><td>' + p[0] + '</td><td' + (p[1] ? '' : ' class="off"') + '>' + (p[1] ? 'Active' : 'Deactivated') + '</td></tr>'; }).join('') +
        '</tbody></table></div><p class="foot-line">8 members. In the file, each one is a row.</p></div>';
    }
    var list = { all: GE, empty: GE_EMPTY, off: GE.filter(function (g) { return g[0] === 'contractors-2023'; }), same: GE_SAME }[s.f];
    return '<div class="d-ge"><div class="tools"><div class="seg">' + FILTERS.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === s.f) + '">' + f[1] + ' ' + f[2] + '</button>'; }).join('') + '</div></div>' +
      '<div class="rows"><table><thead><tr><th scope="col">Group</th><th scope="col">Members</th><th scope="col">Active</th><th scope="col">Deactivated</th><th scope="col" class="note">Notes</th></tr></thead><tbody>' +
      list.map(function (g) {
        return '<tr><td>' + (g[0] === 'design' ? '<button type="button" data-open="1">' + g[0] + '</button>' : g[0]) + (g[5] ? '<small>' + g[5] + '</small>' : '') + '</td><td>' + g[1] + '</td><td>' + g[2] + '</td><td>' + g[3] + '</td><td class="note">' + (g[5] || '') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="foot-line">' + (s.f === 'all' ? '48 groups with 154 people, 9 groups shown here. Open “design” to see its members.' : 'The export takes over the filter: the file has only these groups.') + '</p></div>';
  }
  var geStart = function () { return { f: 'all' }; };
  function runGroupExport(box) {
    var s = geStart();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var f = b.getAttribute('data-f');
      if (f) s.f = f;
      if (b.getAttribute('data-open')) s.open = true;
      else if (b.getAttribute('data-back')) s.open = false;
      else if (!f) return;
      box.innerHTML = groupExport(s);
      var next = box.querySelector(s.open ? '[data-back]' : f ? '[data-f="' + f + '"]' : '[data-open]');
      if (next) next.focus();
    });
  }

  /* ---------- Literature Watch ---------- */

  var WHY = ['Include', 'E1 Not about the product', 'E2 No clinical data', 'E3 No original data', 'E4 Duplicate'];
  var PAPERS = [
    { t: 'Five-year results of a cemented knee prosthesis: data from an example registry', c: 'Example J Orthop. 2026 Dec · PMID 00000001', a: 'We followed 1,204 patients for five years. 31 knees had a revision, most of them because the tibial part had come loose. Pain and function improved in both age groups.' },
    { t: 'Navigation in knee surgery: a narrative review', c: 'Sample Surg Rev. 2026 Dec · PMID 00000002', a: 'This review describes navigation systems for knee surgery and how surgeons learn to use them. It does not report new patient data.' },
    { t: 'Early loosening of a knee prosthesis: a case report', c: 'Demo Case Rep. 2026 Dec · PMID 00000003', a: 'A 71-year-old patient had pain eight weeks after the operation. The images showed that the tibial part had come loose. It was replaced.' }
  ];
  function literatureWatch(s) {
    var p = PAPERS[s.n];
    var log = s.log.length ? s.log.map(function (l) { return '<p>' + l + '</p>'; }).join('') : '<p>Every decision goes into the log, with name, time and the version of the criteria.</p>';
    return '<div class="d-lw"><div class="count"><span><b>' + s.c[0] + '</b>awaiting</span><span><b>' + s.c[1] + '</b>included</span><span><b>' + s.c[2] + '</b>excluded</span></div>' +
      (p ? '<div class="cols"><div class="pub"><p class="dh">' + p.t + '</p><p class="lab">' + p.c + '</p><p class="abs">' + p.a + '</p></div><form autocomplete="off"><fieldset><legend>Your decision</legend><div class="two">' +
        WHY.map(function (w, i) { return '<label class="opt"><input type="radio" name="why" value="' + i + '">' + w + '</label>'; }).join('') +
        '</div></fieldset><div class="go"><label class="opt"><input type="checkbox" name="safe">Safety-relevant</label><button class="btn">Record and next</button></div></form></div>'
        : '<p class="dh">No more publications in this example</p><p class="abs">In the app you would go on with the next one, or create the report in Confluence.</p><div class="go"><button type="button" class="btn plain" data-again="1">Start again</button></div>') +
      '<div class="log" aria-live="polite">' + (s.err ? '<p class="no">' + s.err + '</p>' : '') + log + '</div></div>';
  }
  var lwStart = function () { return { n: 0, c: [23, 10, 32], log: [] }; };
  function runLiteratureWatch(box) {
    var s = lwStart();
    box.addEventListener('submit', function (e) {
      e.preventDefault();
      var pick = box.querySelector('[name="why"]:checked');
      if (!pick) {
        var log = box.querySelector('.log');
        if (!log.querySelector('.no')) log.insertAdjacentHTML('afterbegin', '<p class="no">Choose “Include” or a reason first.</p>');
        box.querySelector('[name="why"]').focus();
        return;
      }
      var i = Number(pick.value), safe = box.querySelector('[name="safe"]').checked;
      s.c[0]--; s.c[i ? 2 : 1]++;
      var d = new Date().toISOString();
      s.log.unshift(d.slice(0, 10) + ', ' + d.slice(11, 16) + ' UTC · You · ' + (i ? 'Excluded, ' + WHY[i] : 'Included') + (safe ? ' · safety flag' : '') + ' · criteria version 2');
      s.n++;
      box.innerHTML = literatureWatch(s);
      var f = box.querySelector('[name="why"], [data-again]');
      if (f) f.focus();
    });
    box.addEventListener('click', function (e) {
      if (!e.target.getAttribute('data-again')) return;
      s = lwStart();
      box.innerHTML = literatureWatch(s);
      box.querySelector('[name="why"]').focus();
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      first: { 'goal-seek': function (l) { return goalSeek(gsStart(), l); }, 'group-audit': function () { return groupAudit(gaStart()); }, 'group-export': function () { return groupExport(geStart()); }, 'literature-watch': function () { return literatureWatch(lwStart()); } },
      seek: seek, profit: profit, GA: GA, GE: GE, FILTERS: FILTERS
    };
    return;
  }

  var RUN = { 'goal-seek': runGoalSeek, 'group-audit': runGroupAudit, 'group-export': runGroupExport, 'literature-watch': runLiteratureWatch };
  Array.prototype.forEach.call(document.querySelectorAll('[data-demo]'), function (box) { RUN[box.getAttribute('data-demo')](box, box.getAttribute('data-lang') || 'en'); });
})();
