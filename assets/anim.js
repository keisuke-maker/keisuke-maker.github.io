/* ささえぎ｜出現アニメーションとヘッダー追従（外部依存なし）
   - 画面に入った要素へ .in を付ける（初回1回だけ）
   - JS無効時は html.js が付かないため、CSS側の初期非表示は一切効かない */
(() => {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var targets = document.querySelectorAll("[data-rv], [data-rv-group], .divider");

  function showAll() {
    for (var i = 0; i < targets.length; i++) targets[i].classList.add("in");
  }

  /* --- スクロール出現 --- */
  if (reduce.matches || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -9% 0px", threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    if (reduce.addEventListener) {
      reduce.addEventListener("change", function () {
        if (reduce.matches) { showAll(); io.disconnect(); }
      });
    }
  }

  /* 出現アニメ完了後は animation を外し、hover/active を素の状態に戻す */
  document.addEventListener("animationend", function (e) {
    var t = e.target;
    if (t.classList && (t.classList.contains("voice") || t.classList.contains("cta-btn"))) {
      t.classList.add("anim-done");
    }
  });

  /* --- ヘッダー: 下スクロールで隠れ、上スクロールで出る --- */
  var hdr = document.querySelector(".site-header");
  if (!hdr) return;
  var last = window.scrollY;
  var raf = 0;
  function onScroll() {
    raf = 0;
    var y = window.scrollY;
    hdr.classList.toggle("is-scrolled", y > 10);
    if (Math.abs(y - last) > 8) {
      hdr.classList.toggle("is-hidden", y > last && y > 120);
      last = y;
    }
  }
  window.addEventListener("scroll", function () {
    if (!raf) raf = requestAnimationFrame(onScroll);
  }, { passive: true });
})();
