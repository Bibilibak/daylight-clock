/* ===== Pogoda (panel ☰, sekcja „Dodatki”): ile światła naprawdę dochodzi przez chmury =====
   Tarcza liczy, gdzie jest Słońce, ale nie wie o chmurach: po wschodzie może być dalej ciemno. Prognoza z Open-Meteo
   (promieniowanie i zachmurzenie co 15 minut) daje ułamek światła, które przechodzi przez chmury. Z niego:
   szarzeje pierścień tarczy i tło strony (tint), a kafelek podaje, przy jakiej wysokości Słońca byłoby tak samo jasno
   na czystym niebie, i kiedy w tej dobie jest naprawdę jasno.
   Domyślnie wyłączone: dopiero po włączeniu wysyłamy współrzędne, zaokrąglone do 0,1° (ok. 10 km). */
var Weather = (function () {
  var BRIGHT = 1000,         // luksy: od tylu uznajemy, że na zewnątrz jest naprawdę jasno
    FRESH = 30 * 6e4,        // nowa prognoza co 30 minut
    RETRY = 2 * 6e4,         // po błędzie (np. brak internetu) próbujemy znowu po 2 minutach
    LM = 115;                // lumenów na wat światła dziennego (W/m² -> lx)
  var data = null,           // { key, at, rows: [{ ms, f, c }] }: f = ułamek światła 0..1, c = zachmurzenie w %
    req = null, failed = { key: "", at: 0 }, ver = 0, vKey = null;

  function on() { return !!(window.Astro && Astro.allowed() && Astro.state().weather) }
  function placeKey() { return lat.toFixed(1) + "," + lon.toFixed(1) }
  function mix(a, b, x) { return a + (b - a) * x }

  /* --- Światło na czystym niebie przy wysokości Słońca h (lx). Wyżej niż 5°: wzór Haurwitza;
     niżej i w czasie zmierzchu: wartości przybliżone, łączone w skali logarytmicznej --- */
  function clearSW(h) { var s = Math.sin(h * R); return s > 0 ? 1098 * s * Math.exp(-0.057 / s) : 0 }   // W/m²
  var TW = [[-18, .001], [-12, .01], [-6, 3.4], [-3, 70], [-0.833, 400], [2, 2000], [5, clearSW(5) * LM]];
  function clearLux(h) {
    if (h <= TW[0][0]) return TW[0][1];
    for (var i = 1; i < TW.length; i++) if (h < TW[i][0]) {
      var a = TW[i - 1], b = TW[i];
      return Math.exp(mix(Math.log(a[1]), Math.log(b[1]), (h - a[0]) / (b[0] - a[0])))
    }
    return clearSW(h) * LM
  }
  // wysokość Słońca, przy której czyste niebo daje tyle samo światła (nie wyżej niż h, bo chmury tylko zabierają)
  function likeAlt(lx, h) {
    var lo = -18, hi = h;
    for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; if (clearLux(m) < lx) lo = m; else hi = m }
    return hi
  }

  // Ułamek światła: przy wyższym Słońcu z promieniowania; przy niskim (promieniowanie bliskie zera) z samego zachmurzenia
  function frac(sw, cloud, h) {
    var byCloud = 1 - .75 * Math.pow(cloud / 100, 3.4);   // Kasten i Czeplak
    if (h <= 4) return byCloud;
    return mix(byCloud, Math.max(.03, Math.min(1, sw / clearSW(h))), Math.min(1, (h - 4) / 6))
  }

  function load(key) {
    if (req && req.key === key) return;
    if (req && req.ctl) req.ctl.abort();   // miejsce zmieniło się w trakcie pobierania
    var p = key.split(","), me = { key: key, ctl: window.AbortController ? new AbortController() : null };
    req = me;
    var stop = setTimeout(function () { if (me.ctl) me.ctl.abort() }, 15e3);
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + p[0] + "&longitude=" + p[1] +
      "&minutely_15=shortwave_radiation,cloud_cover&timeformat=unixtime&past_days=1&forecast_days=3", me.ctl ? { signal: me.ctl.signal } : {})
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
      .then(function (d) {
        if (req !== me || placeKey() !== key) return;   // odpowiedź dla poprzedniego miejsca
        var m = d.minutely_15, rows = [];
        m.time.forEach(function (s, i) {
          var sw = m.shortwave_radiation[i], c = m.cloud_cover[i], ms = s * 1000 - 450e3;   // promieniowanie to średnia z minionych 15 minut: środek przedziału
          if (typeof sw === "number" && typeof c === "number") rows.push({ ms: ms, f: frac(sw, c, sunAlt(ms)), c: c })
        });
        if (!rows.length) throw new Error("pusta prognoza");
        data = { key: key, at: Date.now(), rows: rows }; ver++
      })
      .catch(function () { if (req === me) failed = { key: key, at: Date.now() } })
      .then(function () { clearTimeout(stop); if (req === me) { req = null; tickAll() } })
  }
  function tickAll() { tick(); if (window.Anim) Anim.sky() }   // tick: odświeżanie zegara z js/main.js

  // prognoza dla chwili ms: { f, c } albo null (wyłączone, inne miejsce, poza zakresem)
  function at(ms) {
    if (!on() || !data || data.key !== placeKey()) return null;
    var r = data.rows, lo = 0, hi = r.length - 1;
    if (ms < r[0].ms || ms > r[hi].ms) return null;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (r[m].ms <= ms) lo = m; else hi = m }
    var a = r[lo], b = r[hi], x = b.ms > a.ms ? (ms - a.ms) / (b.ms - a.ms) : 0;
    return { f: mix(a.f, b.f, x), c: mix(a.c, b.c, x) }
  }

  // kolor nieba c (rgb) w chwili ms przygaszony chmurami: im mniej światła przechodzi, tym bardziej szary; nocą bez zmian
  function tint(c, ms) {
    var w = at(ms); if (!w) return c;
    var x = Math.max(0, Math.min(1, (sunAlt(ms) + 6) / 6)) * Math.min(1, (1 - w.f) * 1.1);
    return c.map(function (v, i) { return Math.round(mix(v, [112, 122, 140][i], x)) })
  }

  // [od, do]: pierwsza i ostatnia chwila doby tarczy, gdy jest naprawdę jasno; null: nigdy; undefined: prognoza nie obejmuje całej doby
  function brightWindow(cyc) {
    var a = null, b = null;
    if (!at(cyc.a) || !at(cyc.b)) return undefined;
    for (var ms = cyc.a; ms < cyc.b; ms += 3 * 6e4) if (clearLux(sunAlt(ms)) * at(ms).f >= BRIGHT) { if (a === null) a = ms; b = ms }
    return a === null ? null : [a, b]
  }
  function lxTxt(x) {   // dwie cyfry znaczące: dokładniej prognoza i tak nie wie
    var p = Math.pow(10, Math.max(0, Math.floor(Math.log(Math.max(x, 1)) / Math.LN10) - 1));
    return (Math.round(x / p) * p).toLocaleString(loc())
  }
  function altTxt(h) { return "⁦" + signedTxt(Math.round(h), 0) + "°⁩" }

  function draw(now, cyc, k) {
    var ms = now.getTime(), w = at(ms), h = sunAlt(ms), s = "";
    if (!w) {
      var bad = failed.key === placeKey() && !req;
      return '<div class="vdsub">' + esc(t(bad ? "wxFail" : "wxLoad")) + '</div>'
    }
    if (h > -0.833) {
      var lx = clearLux(h) * w.f;
      s = '<div class="vdbig">' + esc(t(w.f >= .7 ? "wxClear" : w.f >= .4 ? "wxSome" : "wxMost")) + '</div>';
      if (w.f < .7) s += '<p class="vdtxt">' + esc(t("wxLike").replace("{a}", altTxt(likeAlt(lx, h))).replace("{h}", altTxt(h))) + '</p>';
      s += '<div class="vdsub">' + esc(t("wxNow").replace("{p}", Math.round(w.f * 100)).replace("{l}", lxTxt(lx)).replace("{c}", Math.round(w.c))) + '</div>'
    } else
      s = '<div class="vdbig">' + esc(t("wxBelow")) + '</div><div class="vdsub">' + esc(t("wxCloud").replace("{c}", Math.round(w.c))) + '</div>';
    var b = cyc ? brightWindow(cyc) : undefined;
    if (b && b[1] - b[0] > cyc.b - cyc.a - 10 * 6e4) s += '<p class="vdtxt"><b>' + esc(t("wxAll")) + '</b></p>';   // dzień polarny
    else if (b) s += '<p class="vdtxt"><b>' + esc(t("wxBright").replace("{a}", degTxt(k * (b[0] - cyc.a))).replace("{b}", degTxt(k * (b[1] - cyc.a)))) + '</b><br><span class="vdsub">' +
      clockTxt(b[0]) + '–' + clockTxt(b[1]) + '</span></p>';
    else if (b === null) s += '<p class="vdtxt"><b>' + esc(t("wxNever")) + '</b></p>';
    return s + '<p class="cnote">' + esc(t("wxNote")) + ' <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>'
  }

  function update(now, cyc, k) {   // co sekundę z tick() w js/main.js; rysuje tylko, gdy coś się zmieniło
    var sec = $("wxSec"); if (!sec) return;
    var show = on(), key = placeKey(), ms = Date.now();
    sec.hidden = !show;
    if (!show) { vKey = null; return }
    var old = !data || data.key !== key || ms - data.at > FRESH,
      wait = failed.key === key && ms - failed.at < RETRY;
    if (old && !wait && !document.hidden) load(key);
    var v = [key, lat, lon, tz, lang, ver, Math.floor(ms / 6e4), cyc && cyc.a, !!req, failed.at].join("|");
    if (v === vKey) return;
    vKey = v;
    $("wxBox").innerHTML = draw(now, cyc, k)
  }

  return { tick: update, tint: tint, key: function () { return on() && data && data.key === placeKey() ? ver : "" },
    calc: { clearLux: clearLux, likeAlt: likeAlt, frac: frac } }   // do testów
})();
