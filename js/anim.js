/* ===== Ruch: wskazówka dobiega do „teraz”, kolor nieba w tle strony =====
   Przy otwarciu strony (i przy powrocie do tarczy) wskazówka i Słońce przebiegają od wschodu (0°) do obecnego kąta.
   W tym czasie tick() w js/main.js nie ustawia wskazówki (Anim.busy()). Kto woli mniej ruchu (ustawienie systemu),
   widzi od razu właściwe miejsce. Tło strony u góry ma odcień nieba w tej chwili (skyColor z js/main.js). */
var Anim = (function () {
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    busy = false, hold = false, run = 0, DUR = 1700;

  function ease(x) { return 1 - Math.pow(1 - x, 4) }   // szybki start, łagodne dojście

  // przebieg wskazówki od 0° do kąta Słońca; dialDeg może się w tym czasie zmienić (co sekundę), więc czytamy go na bieżąco
  function sweep() {
    if (still || hold || $("dialView").hidden) return;
    var id = ++run, t0 = null, wait = 0;
    busy = true;
    function frame(ts) {
      if (id !== run) return;
      if (dialDeg === null) { if (++wait < 120) return requestAnimationFrame(frame); busy = false; return }   // brak doby słonecznej
      if (t0 === null) t0 = ts;
      var x = Math.min(1, (ts - t0) / DUR);
      placeSun(dialDeg * ease(x));
      if (x < 1) requestAnimationFrame(frame); else { busy = false; placeSun(dialDeg) }
    }
    requestAnimationFrame(frame)
  }

  // odcień nieba: wysokość Słońca teraz -> kolor (jak na pierścieniu tarczy) -> zmienna --sky dla tła strony
  function sky() {
    var cs = getComputedStyle(document.documentElement),
      c = skyColor(sunAlt(Date.now()), hexRgb(cs.getPropertyValue("--night") || "#2f2a5a"), hexRgb(cs.getPropertyValue("--day") || "#ffd36a"));
    if (window.Weather) c = Weather.tint(c, Date.now());   // chmury (js/weather.js)
    document.documentElement.style.setProperty("--sky", "rgb(" + c.join(",") + ")")
  }
  sky(); setInterval(sky, 30000);

  // powrót do tarczy z innej zakładki: wskazówka przebiega jeszcze raz
  ["dayBtn", "dialBtn"].forEach(function (b) {
    if ($(b)) $(b).addEventListener("click", function () { setTimeout(function () { if (!$("dialView").hidden) sweep() }, 0) })
  });
  addEventListener("load", function () { setTimeout(sweep, 0) });

  return {
    busy: function () { return busy },
    sweep: sweep,
    sky: sky,
    hold: function (on) { hold = !!on; if (on) { run++; busy = false } }   // np. przy otwartym ekranie przesilenia
  }
})();
