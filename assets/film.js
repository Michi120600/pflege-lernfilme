/* Kapitel-Sprungmarken: Tippen springt an die Stelle und spielt ab; laufendes Kapitel markieren. */
(function () {
  "use strict";
  var video = document.querySelector("video[data-film]");
  if (!video) return;
  var knoepfe = Array.prototype.slice.call(document.querySelectorAll("button[data-start]"));
  if (!knoepfe.length) return;
  var starts = knoepfe.map(function (b) { return parseFloat(b.getAttribute("data-start")) || 0; });
  var weniger = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var aktiv = -1;

  function markiere(t) {
    var idx = -1;
    for (var i = 0; i < starts.length; i++) {
      if (t + 0.25 >= starts[i]) idx = i;
    }
    if (idx === aktiv) return;
    if (aktiv >= 0) knoepfe[aktiv].removeAttribute("aria-current");
    if (idx >= 0) knoepfe[idx].setAttribute("aria-current", "true");
    aktiv = idx;
  }

  function sichtbar() {
    var r = video.getBoundingClientRect();
    var h = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < 56 || r.top > h * 0.5) {
      video.scrollIntoView({ behavior: weniger && weniger.matches ? "auto" : "smooth", block: "start" });
    }
  }

  function spiele() {
    var p = video.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  }

  knoepfe.forEach(function (b, i) {
    b.addEventListener("click", function () {
      var t = starts[i];
      markiere(t);
      if (video.readyState >= 1) {
        video.currentTime = t;
        spiele();
      } else {
        video.addEventListener("loadedmetadata", function () { video.currentTime = t; }, { once: true });
        spiele();
      }
      sichtbar();
    });
  });

  video.addEventListener("timeupdate", function () { markiere(video.currentTime); });
  video.addEventListener("seeked", function () { markiere(video.currentTime); });
})();
