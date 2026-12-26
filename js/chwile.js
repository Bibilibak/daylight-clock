/* ===== Chwile roku: przesilenia i równonoce na powitanie =====
   W dobie, w której Ziemia przechodzi przez 0°, 90°, 180° albo 270° orbity (OrbitCal.momentAt w js/orbit.js),
   strona zaczyna się od ekranu tej chwili: ile światła dziś, ile przy przeciwnej chwili roku, Słońce w południe,
   co dalej (od jutra przybywa / ubywa) i odliczanie do dokładnej chwili. Po zamknięciu zostaje plakietka pod nagłówkiem,
   która otwiera ekran jeszcze raz. Nazwy idą za półkulą (na południu grudzień to przesilenie letnie).
   Podgląd innej chwili: index.html?chwila=0 | 90 | 180 | 270 (najbliższa taka chwila, z „teraz” ustawionym w jej dobie). */
var Chwile = (function () {
  function add(l, o) { for (var k in o) I18N[l][k] = o[k] }
  add("pl", {
    chwN: "Równonoc wiosenna|Przesilenie letnie|Równonoc jesienna|Przesilenie zimowe",
    chwLead: "Dzień i noc prawie równe, na całej Ziemi.|Najdłuższy dzień i najkrótsza noc roku.|Dzień i noc prawie równe, na całej Ziemi.|Najkrótszy dzień i najdłuższa noc roku.",
    chwToday: "Dziś",
    chwLight: "światła dziś",
    chwArc: "{a}° tarczy",
    chwOpp: "światła {d}",
    chwNoon: "Słońce w południe",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "więcej światła {d}",
    chwLess: "mniej światła {d}",
    chwSet: "zachody późnieją od {d}|zachody jeszcze wcześnieją, do {d}|zachody wcześnieją od {d}|zachody jeszcze późnieją, do {d}",
    chwRate: "co dzień",
    chwRateUp: "światła przybywa",
    chwRateDn: "światła ubywa",
    chwWill: "Ziemia przejdzie przez {a} orbity o {h}",
    chwWas: "Ziemia przeszła przez {a} orbity o {h}",
    chwIn: "za {t}",
    chwAgo: "{t} temu",
    chwGo: "Do zegara",
    chwClose: "Zamknij",
    chwPolarDay: "Słońce nie zachodzi",
    chwPolarNight: "Słońce nie wschodzi"
  });
  add("en", {
    chwN: "March equinox|Summer solstice|September equinox|Winter solstice",
    chwLead: "Day and night almost equal, all over the Earth.|The longest day and the shortest night of the year.|Day and night almost equal, all over the Earth.|The shortest day and the longest night of the year.",
    chwToday: "Today",
    chwLight: "of light today",
    chwArc: "{a}° of the dial",
    chwOpp: "of light on {d}",
    chwNoon: "Sun at noon",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "more light by {d}",
    chwLess: "less light by {d}",
    chwSet: "sunsets later since {d}|sunsets still earlier until {d}|sunsets earlier since {d}|sunsets still later until {d}",
    chwRate: "each day",
    chwRateUp: "more light",
    chwRateDn: "less light",
    chwWill: "The Earth passes {a} of its orbit at {h}",
    chwWas: "The Earth passed {a} of its orbit at {h}",
    chwIn: "in {t}",
    chwAgo: "{t} ago",
    chwGo: "To the clock",
    chwClose: "Close",
    chwPolarDay: "The Sun doesn't set",
    chwPolarNight: "The Sun doesn't rise"
  });
  add("es", {
    chwN: "Equinoccio de marzo|Solsticio de verano|Equinoccio de septiembre|Solsticio de invierno",
    chwLead: "El día y la noche casi iguales, en toda la Tierra.|El día más largo y la noche más corta del año.|El día y la noche casi iguales, en toda la Tierra.|El día más corto y la noche más larga del año.",
    chwToday: "Hoy",
    chwLight: "de luz hoy",
    chwArc: "{a}° de la esfera",
    chwOpp: "de luz el {d}",
    chwNoon: "Sol al mediodía",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "más luz el {d}",
    chwLess: "menos luz el {d}",
    chwSet: "los ocasos se retrasan desde el {d}|los ocasos aún se adelantan, hasta el {d}|los ocasos se adelantan desde el {d}|los ocasos aún se retrasan, hasta el {d}",
    chwRate: "cada día",
    chwRateUp: "más luz",
    chwRateDn: "menos luz",
    chwWill: "La Tierra pasará por {a} de su órbita a las {h}",
    chwWas: "La Tierra pasó por {a} de su órbita a las {h}",
    chwIn: "dentro de {t}",
    chwAgo: "hace {t}",
    chwGo: "Al reloj",
    chwClose: "Cerrar",
    chwPolarDay: "El Sol no se pone",
    chwPolarNight: "El Sol no sale"
  });
  add("de", {
    chwN: "März-Tagundnachtgleiche|Sommersonnenwende|September-Tagundnachtgleiche|Wintersonnenwende",
    chwLead: "Tag und Nacht fast gleich lang, auf der ganzen Erde.|Der längste Tag und die kürzeste Nacht des Jahres.|Tag und Nacht fast gleich lang, auf der ganzen Erde.|Der kürzeste Tag und die längste Nacht des Jahres.",
    chwToday: "Heute",
    chwLight: "Licht heute",
    chwArc: "{a}° des Zifferblatts",
    chwOpp: "Licht am {d}",
    chwNoon: "Sonne am Mittag",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "mehr Licht am {d}",
    chwLess: "weniger Licht am {d}",
    chwSet: "Sonnenuntergänge später seit {d}|Sonnenuntergänge noch früher, bis {d}|Sonnenuntergänge früher seit {d}|Sonnenuntergänge noch später, bis {d}",
    chwRate: "pro Tag",
    chwRateUp: "mehr Licht",
    chwRateDn: "weniger Licht",
    chwWill: "Die Erde durchläuft {a} ihrer Bahn um {h}",
    chwWas: "Die Erde durchlief {a} ihrer Bahn um {h}",
    chwIn: "in {t}",
    chwAgo: "vor {t}",
    chwGo: "Zur Uhr",
    chwClose: "Schließen",
    chwPolarDay: "Die Sonne geht nicht unter",
    chwPolarNight: "Die Sonne geht nicht auf"
  });
  add("fr", {
    chwN: "Équinoxe de mars|Solstice d’été|Équinoxe de septembre|Solstice d’hiver",
    chwLead: "Le jour et la nuit presque égaux, sur toute la Terre.|Le jour le plus long et la nuit la plus courte de l’année.|Le jour et la nuit presque égaux, sur toute la Terre.|Le jour le plus court et la nuit la plus longue de l’année.",
    chwToday: "Aujourd’hui",
    chwLight: "de lumière aujourd’hui",
    chwArc: "{a}° du cadran",
    chwOpp: "de lumière le {d}",
    chwNoon: "Soleil à midi",
    chwNoonOpp: "{d} : {a}°",
    chwMore: "plus de lumière le {d}",
    chwLess: "moins de lumière le {d}",
    chwSet: "couchers plus tardifs depuis le {d}|couchers encore plus tôt, jusqu’au {d}|couchers plus tôt depuis le {d}|couchers encore plus tardifs, jusqu’au {d}",
    chwRate: "par jour",
    chwRateUp: "de lumière en plus",
    chwRateDn: "de lumière en moins",
    chwWill: "La Terre passera par {a} de son orbite à {h}",
    chwWas: "La Terre est passée par {a} de son orbite à {h}",
    chwIn: "dans {t}",
    chwAgo: "il y a {t}",
    chwGo: "Vers l’horloge",
    chwClose: "Fermer",
    chwPolarDay: "Le Soleil ne se couche pas",
    chwPolarNight: "Le Soleil ne se lève pas"
  });
  add("it", {
    chwN: "Equinozio di marzo|Solstizio d’estate|Equinozio di settembre|Solstizio d’inverno",
    chwLead: "Giorno e notte quasi uguali, su tutta la Terra.|Il giorno più lungo e la notte più corta dell’anno.|Giorno e notte quasi uguali, su tutta la Terra.|Il giorno più corto e la notte più lunga dell’anno.",
    chwToday: "Oggi",
    chwLight: "di luce oggi",
    chwArc: "{a}° del quadrante",
    chwOpp: "di luce il {d}",
    chwNoon: "Sole a mezzogiorno",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "più luce il {d}",
    chwLess: "meno luce il {d}",
    chwSet: "tramonti più tardi dal {d}|tramonti ancora più presto, fino al {d}|tramonti più presto dal {d}|tramonti ancora più tardi, fino al {d}",
    chwRate: "al giorno",
    chwRateUp: "luce in più",
    chwRateDn: "luce in meno",
    chwWill: "La Terra passerà per {a} della sua orbita alle {h}",
    chwWas: "La Terra è passata per {a} della sua orbita alle {h}",
    chwIn: "tra {t}",
    chwAgo: "{t} fa",
    chwGo: "All’orologio",
    chwClose: "Chiudi",
    chwPolarDay: "Il Sole non tramonta",
    chwPolarNight: "Il Sole non sorge"
  });
  add("pt", {
    chwN: "Equinócio de março|Solstício de verão|Equinócio de setembro|Solstício de inverno",
    chwLead: "Dia e noite quase iguais, em toda a Terra.|O dia mais longo e a noite mais curta do ano.|Dia e noite quase iguais, em toda a Terra.|O dia mais curto e a noite mais longa do ano.",
    chwToday: "Hoje",
    chwLight: "de luz hoje",
    chwArc: "{a}° do mostrador",
    chwOpp: "de luz em {d}",
    chwNoon: "Sol ao meio-dia",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "mais luz em {d}",
    chwLess: "menos luz em {d}",
    chwSet: "pores do sol mais tarde desde {d}|pores do sol ainda mais cedo, até {d}|pores do sol mais cedo desde {d}|pores do sol ainda mais tarde, até {d}",
    chwRate: "por dia",
    chwRateUp: "mais luz",
    chwRateDn: "menos luz",
    chwWill: "A Terra passará por {a} da sua órbita às {h}",
    chwWas: "A Terra passou por {a} da sua órbita às {h}",
    chwIn: "daqui a {t}",
    chwAgo: "há {t}",
    chwGo: "Para o relógio",
    chwClose: "Fechar",
    chwPolarDay: "O Sol não se põe",
    chwPolarNight: "O Sol não nasce"
  });
  add("uk", {
    chwN: "Березневе рівнодення|Літнє сонцестояння|Вересневе рівнодення|Зимове сонцестояння",
    chwLead: "День і ніч майже рівні, на всій Землі.|Найдовший день і найкоротша ніч року.|День і ніч майже рівні, на всій Землі.|Найкоротший день і найдовша ніч року.",
    chwToday: "Сьогодні",
    chwLight: "світла сьогодні",
    chwArc: "{a}° циферблата",
    chwOpp: "світла {d}",
    chwNoon: "Сонце опівдні",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "більше світла {d}",
    chwLess: "менше світла {d}",
    chwSet: "заходи пізнішають з {d}|заходи ще раннішають, до {d}|заходи раннішають з {d}|заходи ще пізнішають, до {d}",
    chwRate: "щодня",
    chwRateUp: "світла більшає",
    chwRateDn: "світла меншає",
    chwWill: "Земля пройде {a} орбіти о {h}",
    chwWas: "Земля пройшла {a} орбіти о {h}",
    chwIn: "за {t}",
    chwAgo: "{t} тому",
    chwGo: "До годинника",
    chwClose: "Закрити",
    chwPolarDay: "Сонце не заходить",
    chwPolarNight: "Сонце не сходить"
  });
  add("ar", {
    chwN: "اعتدال مارس|الانقلاب الصيفي|اعتدال سبتمبر|الانقلاب الشتوي",
    chwLead: "النهار والليل متساويان تقريبًا على الأرض كلها.|أطول نهار وأقصر ليل في السنة.|النهار والليل متساويان تقريبًا على الأرض كلها.|أقصر نهار وأطول ليل في السنة.",
    chwToday: "اليوم",
    chwLight: "من الضوء اليوم",
    chwArc: "{a}° من القرص",
    chwOpp: "من الضوء في {d}",
    chwNoon: "الشمس عند الظهر",
    chwNoonOpp: "{d}: {a}°",
    chwMore: "ضوء أكثر في {d}",
    chwLess: "ضوء أقل في {d}",
    chwSet: "الغروب يتأخر منذ {d}|الغروب يتقدم بعد، حتى {d}|الغروب يتقدم منذ {d}|الغروب يتأخر بعد، حتى {d}",
    chwRate: "كل يوم",
    chwRateUp: "يزداد الضوء",
    chwRateDn: "يقل الضوء",
    chwWill: "تمر الأرض بـ{a} من مدارها في {h}",
    chwWas: "مرت الأرض بـ{a} من مدارها في {h}",
    chwIn: "بعد {t}",
    chwAgo: "قبل {t}",
    chwGo: "إلى الساعة",
    chwClose: "إغلاق",
    chwPolarDay: "الشمس لا تغرب",
    chwPolarNight: "الشمس لا تشرق"
  });

  var DAY = 864e5, box = null, chip = null, timer = null, raf = 0, cur = null, lastFocus = null;
  function part(k, i) { return t(k).split("|")[i] }
  function sIdx(q) { return lat < 0 ? (q + 2) % 4 : q }   // nazwy za półkulą, jak w js/orbitwheel.js
  function dateTxt(ms, o) { o = o || { day: "numeric", month: "long" }; if (tz) o.timeZone = tz; return new Date(ms).toLocaleDateString(loc(), o) }
  function ltr(x) { return "\u2066" + x + "\u2069" }   // liczby z jednostkami w arabskim: bez przestawiania
  function hm(ms) {   // 7 h 42 min
    var m = Math.round(Math.abs(ms) / 6e4), h = Math.floor(m / 60);
    return ltr((h ? h + " h " + (m % 60 < 10 && h ? "0" : "") : "") + (m % 60) + " min")
  }
  function diffTxt(ms) {   // +3 s, −41 min, +1 h 05 min
    var s = ms > 0 ? "+" : ms < 0 ? "−" : "±", a = Math.abs(ms);
    return ltr(s + (a < 6e4 ? Math.round(a / 1000) + " s" : a < 36e5 ? Math.round(a / 6e4) + " min" : hm(a)))
  }
  function minSec(ms) {   // 3 min 40 s
    var a = Math.round(Math.abs(ms) / 1000);
    return ltr((a >= 60 ? Math.floor(a / 60) + " min " : "") + (a % 60) + " s")
  }

  // światło doby n: długość dnia (ms), wysokość Słońca w górowaniu
  function light(n) {
    var p = sunDayParts(n), noon = sunNoon(n), dc = sol(gam(new Date(noon))).dc / R;
    return { len: p.set - p.rise, alt: 90 - Math.abs(lat - dc), noon: noon, full: p.b - p.a }
  }

  // zachody nie odwracają się w dniu przesilenia: najwcześniejszy zachód (zimą) albo najpóźniejszy (latem) wypada
  // kilka dni obok. Zwraca tekst „zachody późnieją od 13 gru” albo „zachody jeszcze późnieją, do 25 cze”.
  function setTurn(n, winter) {
    var best = null, bv = null;
    for (var i = -25; i <= 25; i++) {
      var p = sunDayParts(n + i); if (p.set - p.rise < 6e4 || p.set - p.rise > p.b - p.a - 6e4) return "";   // noc albo dzień polarny
      var o = tzParts(p.set), v = o.hour * 60 + o.minute + (o.second || 0) / 60 + 1440 * (localDay(p.set) - localDay(sunNoon(n + i)));   // zachód po północy należy do poprzedniej daty
      if (bv === null || (winter ? v < bv : v > bv)) { bv = v; best = n + i }
    }
    if (Math.abs(best - n) === 25) return "";   // brzeg okna (tropiki): prawdziwe odwrócenie jest dalej
    var k = (winter ? 0 : 2) + (best > n ? 1 : 0);
    return part("chwSet", k).replace("{d}", dateTxt(sunNoon(best), { day: "numeric", month: "short" }))
  }

  // chwila roku w dobie chwili ms: { p: 0..3, ms } albo null
  function find(ms) {
    var n = sunDay(ms), y = new Date(ms).getUTCFullYear();
    for (var Y = y - 1; Y <= y; Y++) for (var p = 0; p < 4; p++) {
      var m = OrbitCal.momentAt(Y, p * 90);
      if (sunDay(m) === n) return { p: p, ms: m }
    }
    return null
  }
  // podgląd (?chwila=270): najbliższa przyszła albo dzisiejsza chwila tego punktu
  function preview(a) {
    var now = Date.now(), y = new Date(now).getUTCFullYear(), best = null;
    for (var Y = y - 1; Y <= y + 1; Y++) {
      var m = OrbitCal.momentAt(Y, a);
      if (sunDay(m) >= sunDay(now) && (!best || m < best.ms)) best = { p: a / 90, ms: m }
    }
    return best
  }

  function data(c, now) {
    var n = sunDay(now), L = light(n),
      opp = OrbitCal.momentAt(new Date(c.ms).getUTCFullYear() - (c.p < 2 ? 1 : 0), (c.p * 90 + 180) % 360),   // przeciwna chwila, ok. pół roku wcześniej
      nO = sunDay(opp), LO = light(nO),
      L1 = light(n + 1), L30 = light(n + 30);
    return { n: n, L: L, LO: LO, opp: sunNoon(nO), tom: L1.len - L.len, month: L30.len - L.len, mDay: sunNoon(n + 30), set: c.p % 2 ? setTurn(n, sIdx(c.p) === 3) : "" }
  }

  /* --- rysunek: wewnątrz doba (łuk światła dziś i, przerywany, przy przeciwnej chwili), na zewnątrz orbita z Ziemią --- */
  var C = 150;
  function P(a, r) { return [C - r * Math.cos(a * R), C - r * Math.sin(a * R)] }   // 0° po lewej, w górę = zgodnie ze wskazówkami (jak tarcza)
  function arcD(a0, a1, r) {
    var d = Math.max(0.01, Math.min(359.99, a1 - a0)), s = P(a0, r), e = P(a0 + d, r);
    return "M" + s[0].toFixed(2) + " " + s[1].toFixed(2) + "A" + r + " " + r + " 0 " + (d > 180 ? 1 : 0) + " 1 " + e[0].toFixed(2) + " " + e[1].toFixed(2)
  }
  function svg(c, d) {
    var arc = Math.max(0, Math.min(360, d.L.len / d.L.full * 360)), arcO = Math.max(0, Math.min(360, d.LO.len / d.LO.full * 360)),
      rot = lat < 0 ? 180 : 0, h = "", i;
    // orbita: kreski co 30°, cztery punkty roku, łuk ostatniej ćwiartki prowadzi Ziemię do dzisiejszego punktu
    for (i = 0; i < 360; i += 30) {
      var q1 = P(i + rot, 133), q2 = P(i + rot, i % 90 ? 138 : 143);
      h += '<line x1="' + q1[0].toFixed(1) + '" y1="' + q1[1].toFixed(1) + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) + '"' + (i % 90 ? '' : ' class="chw-pkt"') + '/>'
    }
    var tgt = c.p * 90 + rot;
    return '<svg class="chw-svg" viewBox="0 0 300 300" aria-hidden="true">' +
      '<defs><linearGradient id="chwG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36a"/><stop offset="1" stop-color="#f08a00"/></linearGradient>' +
      '<radialGradient id="chwS"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffb02e"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="chw-orb" cx="150" cy="150" r="138"/>' +
      '<g class="chw-kreski">' + h + '</g>' +
      '<path class="chw-trop" d="' + arcD(tgt - 90, tgt, 138) + '" pathLength="1"/>' +
      '<circle class="chw-ziemia" r="5.5" cx="' + P(tgt, 138)[0].toFixed(1) + '" cy="' + P(tgt, 138)[1].toFixed(1) + '"/>' +
      '<circle class="chw-noc" cx="150" cy="150" r="96"/>' +
      (arcO > 0.5 ? '<path class="chw-opp" d="' + arcD(0, arcO, 96) + '"/>' : '') +
      (arc > 0.5 ? '<path class="chw-dzien" d="' + arcD(0, arc, 96) + '" pathLength="1"/>' : '') +
      '<circle class="chw-slonce-aura" r="22" fill="url(#chwS)" cx="' + P(0, 96)[0] + '" cy="' + P(0, 96)[1] + '"/>' +
      '<circle class="chw-slonce" r="8" cx="' + P(0, 96)[0] + '" cy="' + P(0, 96)[1] + '"/>' +
      '<text class="chw-mid" x="150" y="152">' + c.p * 90 + '°</text>' +
      '<text class="chw-mid2" x="150" y="174">' + part("lpN", sIdx(c.p)) + '</text>' +
      '</svg>'
  }
  // Słońce przebiega łuk dzisiejszego dnia od wschodu do zachodu, w pętli
  function sunRun(arc) {
    cancelAnimationFrame(raf);
    var s = box.querySelector(".chw-slonce"), a = box.querySelector(".chw-slonce-aura"), t0 = null, DUR = 5200, PAUSE = 1400, DELAY = 1500;
    if (!s || arc < 1 || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      if (s) { var e = P(arc / 2, 96); [s, a].forEach(function (el) { el.setAttribute("cx", e[0]); el.setAttribute("cy", e[1]) }) }
      return
    }
    function frame(ts) {
      if (!box) return;
      if (t0 === null) t0 = ts;
      var x = Math.max(0, ts - t0 - DELAY) % (DUR + PAUSE) / DUR, f = x >= 1 ? 1 : (1 - Math.cos(Math.PI * x)) / 2, q = P(arc * f, 96);
      [s, a].forEach(function (el) { el.setAttribute("cx", q[0].toFixed(2)); el.setAttribute("cy", q[1].toFixed(2)) });
      s.style.opacity = a.style.opacity = x >= 1 ? 0 : 1;
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  }

  function stars() {   // gwiazdy w tle: stałe dla dnia (to samo niebo przy każdym otwarciu)
    var h = "", s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647 }
    for (var i = 0; i < 70; i++) h += '<i style="left:' + (rnd() * 100).toFixed(1) + '%;top:' + (rnd() * 100).toFixed(1) + '%;--d:' + (rnd() * 4).toFixed(2) + 's;--s:' + (1 + rnd() * 2).toFixed(1) + 'px"></i>';
    return '<div class="chw-gwiazdy">' + h + '</div>'
  }

  function moment(c, now) {   // linijka z dokładną chwilą i odliczaniem
    var a = "⁦" + c.p * 90 + "°⁩", h = clockTxt(c.ms), dt = c.ms - now, abs = Math.abs(dt),
      tm = abs < 6e4 ? Math.round(abs / 1000) + " s" : hm(abs);
    return t(dt > 0 ? "chwWill" : "chwWas").replace("{a}", a).replace("{h}", h) + ' · <b>' + t(dt > 0 ? "chwIn" : "chwAgo").replace("{t}", tm) + '</b>'
  }

  function open(c, fake) {
    if (box) return;
    cur = c;
    var now = fake || Date.now(), d = data(c, now), q = sIdx(c.p), cls = ["chw-wios", "chw-lato", "chw-jes", "chw-zima"][q],
      oppD = dateTxt(d.opp), mD = dateTxt(d.mDay), polar = d.L.len < 6e4 ? "chwPolarNight" : d.L.len > d.L.full - 6e4 ? "chwPolarDay" : "";
    var equ = c.p % 2 === 0,
      f1 = equ
        ? '<b data-n>' + minSec(d.tom) + '</b><span>' + t(d.tom >= 0 ? "chwRateUp" : "chwRateDn") + ' ' + t("chwRate") + '</span>'
        : '<b data-n>' + diffTxt(d.month) + '</b><span>' + t(d.month >= 0 ? "chwMore" : "chwLess").replace("{d}", mD) + '</span>' + (d.set ? '<small>' + d.set + '</small>' : ''),
      f2 = '<b data-n>' + Math.round(d.L.alt) + '°</b><span>' + t("chwNoon") + '</span><small>' + t("chwNoonOpp").replace("{d}", oppD).replace("{a}", Math.round(d.LO.alt)) + '</small>',
      f3 = '<b data-n>' + hm(d.LO.len) + '</b><span>' + t("chwOpp").replace("{d}", oppD) + '</span><small>' + diffTxt(d.LO.len - d.L.len) + '</small>';
    box = document.createElement("div");
    box.className = "chw " + cls;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "chwT");
    box.innerHTML = stars() +
      '<div class="chw-in">' +
      '<p class="chw-kick">' + t("chwToday") + ' · ' + dateTxt(c.ms) + '</p>' +
      '<h2 id="chwT">' + part("chwN", q) + '</h2>' +
      '<p class="chw-lead">' + part("chwLead", q) + '</p>' +
      svg(c, d) +
      '<div class="chw-big"><b>' + (polar ? t(polar) : hm(d.L.len)) + '</b><span>' + (polar ? "" : t("chwLight") + ' · ' + t("chwArc").replace("{a}", Math.round(d.L.len / d.L.full * 360))) + '</span></div>' +
      (polar && !equ && Math.abs(d.month) < 6e4 ? '<div class="chw-fakty" style="grid-template-columns:1fr 1fr">' : '<div class="chw-fakty"><div>' + f1 + '</div>') + '<div>' + f2 + '</div><div>' + f3 + '</div></div>' +
      '<p class="chw-chwila" aria-live="off">' + moment(c, now) + '</p>' +
      '<button type="button" class="chw-dalej">' + t("chwGo") + ' <span aria-hidden="true">→</span></button>' +
      '</div>' +
      '<button type="button" class="chw-x" aria-label="' + t("chwClose") + '">×</button>';
    document.body.appendChild(box);
    document.documentElement.classList.add("chw-otwarte");
    if (window.Anim) Anim.hold(true);
    lastFocus = document.activeElement;
    box.querySelector(".chw-dalej").focus({ preventScroll: true });
    box.querySelector(".chw-dalej").onclick = close;
    box.querySelector(".chw-x").onclick = close;
    box.tabIndex = -1;   // klik w tło zostawia fokus w oknie, więc Escape dalej działa
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close() }
      if (e.key === "Tab") {   // fokus zostaje w oknie
        var b = box.querySelectorAll("button"), first = b[0], last = b[b.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    });
    sunRun(Math.max(0, Math.min(360, d.L.len / d.L.full * 360)));
    clearInterval(timer);
    timer = setInterval(function () { var m = box && box.querySelector(".chw-chwila"); if (m) m.innerHTML = moment(c, fake ? fake + (Date.now() - t0) : Date.now()) }, 1000);
    var t0 = Date.now()
  }

  function close() {
    if (!box) return;
    var b = box;
    box = null;
    clearInterval(timer); cancelAnimationFrame(raf);
    b.classList.add("chw-wyjscie");
    document.documentElement.classList.remove("chw-otwarte");
    setTimeout(function () { b.remove() }, 520);
    if (window.Anim) { Anim.hold(false); Anim.sweep() }
    showChip();
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) lastFocus.focus({ preventScroll: true })
  }

  // plakietka pod nagłówkiem: „✦ Przesilenie zimowe · 21:50”, otwiera ekran jeszcze raz
  function showChip() {
    if (!cur) return;
    if (!chip) {
      chip = document.createElement("button");
      chip.type = "button"; chip.className = "chw-chip";
      chip.onclick = function () { open(cur, fakeNow) };
      var w = $("whereBox"); w.parentNode.insertBefore(chip, w)
    }
    chip.innerHTML = '<span aria-hidden="true">✦</span> ' + part("chwN", sIdx(cur.p)) + ' · ' + clockTxt(cur.ms)
  }

  // inne miejsce albo nowa doba: plakietka zawsze mówi o dzisiejszej chwili oglądanego miejsca (w podglądzie zostaje)
  function refresh() {
    if (box) return;
    if (!fakeNow) cur = find(Date.now());
    if (cur) showChip(); else if (chip) { chip.remove(); chip = null }
  }
  setInterval(refresh, 6e4);

  var fakeNow = null;
  function start() {
    var m = /[?&]chwila=(0|90|180|270)\b/.exec(location.search), c;
    if (m) { c = preview(+m[1]); if (c) fakeNow = Math.max(sunDayStart(sunDay(c.ms)) + 9 * 36e5, Math.min(c.ms - 36e5, sunDayStart(sunDay(c.ms) + 1) - 36e5)) }
    else c = find(Date.now());
    if (!c) return;
    cur = c;
    open(c, fakeNow)
  }
  addEventListener("load", start);
  // po zmianie języka plakietka mówi w nowym języku
  var setLang0 = setLang;
  setLang = function (l) { setLang0(l); if (chip) showChip() };

  return {
    open: function () { if (cur) open(cur, fakeNow) },
    refresh: refresh
  }
})();
