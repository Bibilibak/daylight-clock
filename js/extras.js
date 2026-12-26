/* ===== Dodatki (panel ☰, sekcja „Dodatki”): godziny na tarczy, witamina D, cykl i Księżyc =====
   Przełączniki są w ustawieniach Astro (localStorage "astro": hours, vitd, cycle), domyślnie wyłączone.
   Extras.tick(now, cyc, k) wołane co sekundę z tick() w js/main.js; rysuje tylko, gdy coś się zmieniło. */
var Extras = (function () {
  function on(k) { return !!(window.Astro && Astro.allowed() && Astro.state()[k]) }
  var DAY = 864e5;
  function dateTxt(ms, o) { o = o || { day: "numeric", month: "long" }; if (tz) o.timeZone = tz; return new Date(ms).toLocaleDateString(loc(), o) }

  /* --- Godziny: pełne godziny zegara miasta wokół tarczy, w miejscu, gdzie Słońce jest o tej godzinie --- */
  var hKey = null;
  function hours(cyc, k) {
    var g = $("hoursG"); if (!g) return;
    var key = on("hours") && cyc ? cyc.a + "|" + cyc.b + "|" + tz + "|" + lat + "|" + lon : "";
    if (key === hKey) return;
    hKey = key;
    if (!key) { g.innerHTML = ""; return }
    var o = tzParts(cyc.a), ms = cyc.a - ((o.minute * 60 + (o.second || 0)) * 1000) + 36e5, h = "", n = 0;   // pierwsza pełna godzina po wschodzie
    for (; ms < cyc.b && n < 30; ms += 36e5, n++) {
      var hr = tzParts(ms), m = hr.minute ? ms - hr.minute * 6e4 : ms;   // zmiana czasu o pół godziny: wracamy do pełnej
      if (m < cyc.a || m >= cyc.b) continue;
      var p = pt(k * (m - cyc.a), 165);
      h += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" dominant-baseline="central">⁦' + hr.hour + '⁩</text>'
    }
    g.innerHTML = h
  }

  /* --- Witamina D: skóra wytwarza ją z UVB, gdy Słońce jest wyżej niż ok. 45° (cień krótszy niż wzrost) --- */
  var VD = 45, vKey = null;
  function vdWindow(cyc) {   // [od, do] w dobie tarczy albo null
    var st = 2 * 6e4, a = null, b = null;
    for (var ms = cyc.a; ms < cyc.b; ms += st) if (sunAlt(ms) > VD) { if (a === null) a = ms; b = ms }
    return a === null ? null : [a, Math.min(cyc.b, b + st)]
  }
  function noonAlt(ms) { return 90 - Math.abs(lat - sol(gam(new Date(ms))).dc / R) }   // najwyższe Słońce w dniu ms
  function vdYear(ms) {   // w którym okresie roku w tym miejscu okno w ogóle jest
    var y = new Date(ms).getUTCFullYear(), n = Math.round((Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / DAY), f = [], i,
      noon = 12 * 36e5 - lon / 15 * 36e5;   // średnie południe słoneczne w tym miejscu (UTC)
    for (i = 0; i < n; i++) f.push(noonAlt(Date.UTC(y, 0, 1) + i * DAY + noon) > VD);
    if (f.every(Boolean)) return "all";
    if (!f.some(Boolean)) return "none";
    var s = -1, e = -1;
    for (i = 0; i < n; i++) {
      if (f[i] && !f[(i - 1 + n) % n]) s = i;
      if (f[i] && !f[(i + 1) % n]) e = i
    }
    return [Date.UTC(y, 0, 1) + s * DAY + noon, Date.UTC(y, 0, 1) + e * DAY + noon]
  }
  function vitd(cyc, k) {
    var sec = $("vdSec"), arc = $("vdArc"); if (!sec) return;
    var show = on("vitd") && !!cyc, key = show ? cyc.a + "|" + cyc.b + "|" + lat + "|" + lon + "|" + lang + "|" + tz : "";
    sec.hidden = !show;
    if (key === vKey) return;
    vKey = key;
    if (!show) { if (arc) arc.setAttribute("d", ""); return }
    var w = vdWindow(cyc), m = noonAlt(cyc.noon), yr = vdYear(cyc.noon), h = "";
    if (arc) arc.setAttribute("d", w ? arcSeg(k * (w[0] - cyc.a), k * (w[1] - cyc.a), 126) : "");
    if (w) {
      var mins = Math.round((w[1] - w[0]) / 6e4);
      h += '<div class="vdbig">' + esc(t("vdWin").replace("{a}", degTxt(k * (w[0] - cyc.a))).replace("{b}", degTxt(k * (w[1] - cyc.a)))) + '</div>' +
        '<div class="vdsub">' + clockTxt(w[0]) + '–' + clockTxt(w[1]) + ' · ' + esc(t("vdLen").replace("{h}", Math.floor(mins / 60)).replace("{m}", mins % 60)) + '</div>' +
        '<p class="vdtxt">' + esc(t("vdSun")) + '</p>' +
        '<p class="vdtxt"><b>' + esc(t("vdDoseNo")) + '</b></p>'
    } else
      h += '<div class="vdbig">' + esc(t("vdNone")) + '</div>' +
        '<div class="vdsub">' + esc(t("vdMax").replace("{m}", num(m, 1).replace("-", "−") + "°")) + '</div>' +
        '<p class="vdtxt"><b>' + esc(t("vdDose")) + '</b></p>';
    h += '<p class="vdtxt">' + esc(yr === "all" ? t("vdYearAll") : yr === "none" ? t("vdYearNo") :
      t("vdYear").replace("{a}", dateTxt(yr[0])).replace("{b}", dateTxt(yr[1]))) + '</p>' +
      '<p class="cnote">' + esc(t("vdNote")) + '</p>';
    $("vdBox").innerHTML = h
  }

  /* --- Cykl i Księżyc: początek ostatniej miesiączki + długość cyklu; na kole miesiąca księżycowego (nów u góry)
     łuki miesiączek: najbardziej zewnętrzny = wpisana, kolejne do środka = następne (przewidywane).
     Dane tylko do zamknięcia strony (jak data urodzenia), nic nie trafia do localStorage. --- */
  var cy = { dd: "", mm: "", yy: "", len: "28", per: "5" }, cKey = null, built = false;
  function field(k, lbl, len, ph) {
    return '<label class="bdf"><span>' + esc(lbl) + '</span><input data-cy="' + k + '" inputmode="numeric" autocomplete="off" maxlength="' + len + '" size="' + len +
      '" placeholder="' + ph + '" value="' + esc(cy[k]) + '"></label>'
  }
  function build() {
    $("cycIn").innerHTML = '<div class="cyl">' + esc(t("cycStart")) + '</div><div class="bdin">' + field("dd", t("bdD"), 2, "00") + field("mm", t("bdM"), 2, "00") + field("yy", t("bdYr"), 4, "0000") +
      field("len", t("cycLen"), 2, "28") + field("per", t("cycPer"), 2, "5") + '</div>';
    built = lang
  }
  function read() {   // { s: początek (ms, południe tego dnia w mieście), L, P } albo null
    var d = +cy.dd, m = +cy.mm, y = +cy.yy, L = +cy.len, P = +cy.per;
    if (!/^\d{1,2}$/.test(cy.dd) || !/^\d{1,2}$/.test(cy.mm) || !/^\d{4}$/.test(cy.yy)) return null;
    var g = new Date(Date.UTC(y, m - 1, d));
    if (g.getUTCDate() !== d || g.getUTCMonth() !== m - 1) return null;
    if (!(L >= 20 && L <= 45) || !(P >= 1 && P <= 10)) return null;
    var s = zoned(y, m - 1, d, 12, 0);
    return localDay(s) > localDay(Date.now()) ? null : { s: s, L: L, P: P }
  }
  function moonPh(ms) {   // { f: ułamek miesiąca księżycowego 0..1, age: dni od nowiu, len }
    var c = lunarCycle(new Date(ms));
    return { f: (ms - c.last) / (c.next - c.last), age: (ms - c.last) / DAY, len: c.length }
  }
  function rel(ms) {   // „3 dni po pełni”, „w nowiu”, „2 dni przed I kwadrą”
    var p = moonPh(ms), q = Math.round(p.f * 4) % 4, dd = p.age - Math.round(p.f * 4) * p.len / 4, a = Math.round(Math.abs(dd));
    if (!a) return t("cqO" + q);
    return t(dd > 0 ? "cqA" : "cqB").replace("{n}", a).replace("{d}", t(dayKey(a))).replace("{p}", t((dd > 0 ? "cqA" : "cqB") + q))
  }
  function cycle(now) {
    var sec = $("cycSec"); if (!sec) return;
    var show = on("cycle");
    sec.hidden = !show;
    if (!show) return;
    if (built !== lang) { build(); cKey = null }
    var v = read(), key = (v ? v.s + "|" + v.L + "|" + v.P : "") + "|" + lang + "|" + Math.floor(now.getTime() / 6e4) + "|" + lat;
    if (key === cKey) return;
    cKey = key;
    var out = $("cycOut");
    if (!v) { out.innerHTML = '<p class="cnote">' + esc(t(cy.dd || cy.mm || cy.yy ? "cycBad" : "cycHint")) + '</p>'; return }
    var ms = now.getTime(), dd = localDay(ms) - localDay(v.s), done = Math.floor(dd / v.L), s0 = v.s + done * v.L * DAY,   // początek bieżącego cyklu (przewidywany, jeśli minął już cały)
      day = dd - done * v.L + 1, N = 6, starts = [], i;
    for (i = 0; i < N; i++) starts.push(v.s + i * v.L * DAY);
    if (done >= N - 1) for (i = 1; i < N; i++) starts[i] = s0 + (i - 1) * v.L * DAY;   // wpisana dawno: pokaż wpisaną i bieżące
    // koło: miesiąc księżycowy, nów u góry, zgodnie ze wskazówkami zegara
    function P2(f, rr) { var a = (f * 360 - 90) * R; return [(rr * Math.cos(a)).toFixed(1), (rr * Math.sin(a)).toFixed(1)] }
    var svg = '<svg class="cycsvg" viewBox="-115 -115 230 230" role="img" aria-label="' + esc(t("cycAria")) + '">' +
      '<circle r="92" fill="none" stroke="var(--arc)" stroke-width="1"/>';
    for (i = 0; i < 8; i++) { var q = P2(i / 8, 100); svg += phaseGlyph(i * 45, +q[0], +q[1], i % 2 ? 6 : 8) }
    var rows = "";
    starts.forEach(function (s, j) {
      var a = moonPh(s), b = moonPh(s + v.P * DAY), rr = 84 - j * 8, f0 = a.f, f1 = b.f < f0 ? b.f + 1 : b.f,
        p0 = P2(f0, rr), p1 = P2(f1, rr), past = localDay(s) <= localDay(ms), op = past ? 1 : .55;
      svg += '<path d="M' + p0.join(" ") + ' A' + rr + ' ' + rr + ' 0 ' + (f1 - f0 > .5 ? 1 : 0) + ' 1 ' + p1.join(" ") + '" fill="none" stroke="#d6457a" stroke-width="6" stroke-linecap="round" opacity="' + op + '"' +
        (past ? '' : ' stroke-dasharray="2 3"') + '/>' +
        '<circle cx="' + p0[0] + '" cy="' + p0[1] + '" r="3.4" fill="' + (past ? "#d6457a" : "var(--bg)") + '" stroke="#d6457a" stroke-width="1.5"/>';
      rows += '<li' + (past ? '' : ' class="cpred"') + '><i style="opacity:' + op + '"></i><b>' + esc(dateTxt(s, { day: "numeric", month: "short", year: "numeric" })) + '</b> ' + esc(rel(s)) + (past ? '' : ' <small>' + esc(t("cycPred")) + '</small>') + '</li>'
    });
    var nf = P2(moonPh(ms).f, 92), np = P2(moonPh(ms).f, 30);   // dziś: kreska od środka do brzegu
    svg += '<line x1="' + np[0] + '" y1="' + np[1] + '" x2="' + nf[0] + '" y2="' + nf[1] + '" stroke="#8ea3c2" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>';
    var drift = Math.abs(29.53 - v.L);
    out.innerHTML = '<div class="vdbig">' + esc(t("cycDay").replace("{d}", day).replace("{n}", v.L)) + '</div>' +
      '<div class="vdsub">' + esc(t("moonH") + ": " + t("ph" + phaseIdx(moonPos(now).ph)) + ", " + rel(ms)) + '</div>' +
      svg + '<ul class="cyclist">' + rows + '</ul>' +
      '<p class="cnote">' + esc(t("cycLeg")) + '</p>' +
      '<p class="cnote">' + esc(t(drift < .3 ? "cycSame" : "cycDrift").replace("{c}", v.L).replace("{s}", num(drift, 1)).replace("{w}", t(v.L < 29.53 ? "cycEarlier" : "cycLater"))) + '</p>' +
      '<p class="cnote">' + esc(t("cycNote")) + '</p>'
  }
  if ($("cycIn")) $("cycIn").addEventListener("input", function (e) {
    var k = e.target.getAttribute("data-cy"); if (!k) return;
    cy[k] = e.target.value.replace(/\D/g, ""); if (e.target.value !== cy[k]) e.target.value = cy[k];
    cKey = null; cycle(new Date())
  });

  function tick(now, cyc, k) { hours(cyc, k); vitd(cyc, k); cycle(now) }
  return { tick: tick, refresh: function () { hKey = vKey = cKey = null; built = false } }
})();
