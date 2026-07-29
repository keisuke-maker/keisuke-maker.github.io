/* ささえぎ｜GSAP による上乗せ演出。
   読み込めない環境・reduced-motion では何もせず、anim.js の素の動きだけで完結する */
(() => {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("gsap");

  /* 支え木: スクロールで少し遅れてついてくる（奥行き） */
  var art = document.querySelector(".sasaegi-art");
  if (art) {
    gsap.to(art, {
      yPercent: 16,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
    });
  }

  /* 区切り線: スクロールの進みに合わせて描かれる */
  document.querySelectorAll(".divider path").forEach(function (p) {
    gsap.fromTo(p, { strokeDashoffset: 1 }, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: p.closest(".divider"), start: "top 95%", end: "top 40%", scrub: 0.4 }
    });
  });

  /* 挿絵: 紙の上でゆっくり浮かぶ */
  gsap.utils.toArray(".service .illust, .profile-card .illust").forEach(function (el, i) {
    gsap.to(el, {
      y: -5,
      rotation: i % 2 ? 1.5 : -1.5,
      duration: 3.4 + i * 0.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1
    });
  });

  /* ヘッダー下: 読み進みに合わせて色鉛筆の線が伸びる */
  var crayon = document.querySelector(".scroll-crayon");
  if (crayon) {
    gsap.to(crayon, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
    });
  }
})();
