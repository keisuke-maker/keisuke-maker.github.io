/* ささえぎ｜出現アニメーションとヘッダー追従（外部依存なし）

   安全設計:
   - index.html の同期スクリプトが html に .js を付け、同時に 1.6 秒の
     見張りタイマーを仕掛ける。このファイルが起動すればタイマーを解除する。
     起動しなければ .js が外れ、全コンテンツが素の状態で残る（白画面を作らない）
   - 出現は「装飾の上乗せ」。ヒーローは読み込み直後にCSSだけで動くので
     このファイルが遅れても最大の文字（LCP）は待たされない */
(() => {
  "use strict";

  var html = document.documentElement;
  if (window.__sasaegiWatchdog) clearTimeout(window.__sasaegiWatchdog);

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 残りの字形を後から有効化する。表示をブロックしないための後回し読み。
     ここが動かなくても、このページの文字は fonts.css 側で全て揃っている */
  document.querySelectorAll("link[data-lazy-css]").forEach(function (l) {
    l.media = "all";
  });

  /* --- 並び順で時差をつける（nth-child に依存しない＝要素が増減しても壊れない） --- */
  var setIndex = function (selector) {
    document.querySelectorAll(selector).forEach(function (parent) {
      Array.prototype.forEach.call(parent.children, function (child, i) {
        child.style.setProperty("--i", i);
      });
    });
  };
  setIndex(".badge-row");
  setIndex(".voice-grid");
  setIndex(".menu-grid");
  setIndex(".steps");

  /* --- 見出しを1文字ずつに分ける（筆で置くように立ち上げる）---
     日本語の読み上げは前後の文脈で漢字の読みが決まるため、
     分解した文字は読み上げ対象から外し、見出し全体に元の一文を持たせる */
  var h1 = document.querySelector(".hero h1");
  if (h1 && !reduce.matches) {
    var label = h1.textContent.replace(/\s+/g, "");
    var ci = 0;
    var split = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          Array.prototype.forEach.call(n.textContent, function (chr) {
            var s = document.createElement("span");
            s.className = "ch";
            s.textContent = chr;
            s.style.setProperty("--ci", ci++);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.nodeName !== "BR") {
          split(n);
        }
      });
    };
    split(h1);
    h1.setAttribute("aria-label", label);
    Array.prototype.forEach.call(h1.children, function (el) {
      el.setAttribute("aria-hidden", "true");
    });
    h1.classList.add("split");
  }

  /* --- スクロール出現（初回1回だけ） --- */
  var targets = document.querySelectorAll("[data-rv], [data-rv-group]");
  var showAll = function () {
    targets.forEach(function (el) { el.classList.add("in"); });
  };

  if (reduce.matches || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });

    /* 保険: 何らかの理由で発火しないまま3秒経ったら全部見せる */
    setTimeout(showAll, 3000);

    if (reduce.addEventListener) {
      reduce.addEventListener("change", function () {
        if (reduce.matches) { showAll(); io.disconnect(); }
      });
    }
  }

  /* 演出が終わった要素は animation を外し、hover / active を素の状態に戻す */
  document.addEventListener("animationend", function (e) {
    var t = e.target;
    if (t.classList && (t.classList.contains("voice") ||
                        t.classList.contains("menu-card") ||
                        t.classList.contains("cta-btn") ||
                        t.classList.contains("badge") ||
                        t.classList.contains("ch"))) {
      t.classList.add("anim-done");
    }
  });

  /* --- ヘッダー: 下スクロールで隠れ、上スクロールで出る --- */
  var hdr = document.querySelector(".site-header");
  if (!hdr) return;

  var last = window.scrollY;
  var raf = 0;
  var scrolled = false;

  var onScroll = function () {
    raf = 0;
    var y = window.scrollY;

    /* しきい値に幅を持たせ、境目での点滅を防ぐ */
    if (!scrolled && y > 24) { scrolled = true; hdr.classList.add("is-scrolled"); }
    else if (scrolled && y < 8) { scrolled = false; hdr.classList.remove("is-scrolled"); }

    if (Math.abs(y - last) > 8) {
      hdr.classList.toggle("is-hidden", y > last && y > 160);
      last = y;
    }
  };

  window.addEventListener("scroll", function () {
    if (!raf) raf = requestAnimationFrame(onScroll);
  }, { passive: true });

  /* 追従ヘッダーの高さぶん、ページ内リンクの着地点を下げる */
  var setAnchorOffset = function () {
    html.style.setProperty("--header-h", hdr.offsetHeight + "px");
  };
  setAnchorOffset();
  window.addEventListener("resize", setAnchorOffset, { passive: true });
})();
