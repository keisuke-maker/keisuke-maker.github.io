/* ささえぎ｜LINE の友だち追加の入口を、来た経路ごとに分ける（どの SNS から何人来たかを数えるため）

   - SNS のプロフィールには https://sasaegi.jp/?utm_source=threads のように経路をつけて載せる
   - このページの「LINEで相談」のボタン（data-line のついたリンク）の行き先を、その経路の URL に替える
   - 経路が無い・分からないときは「① HP直接・不明」の URL
   - 下の URL が https://lin.ee/ か https://line.me/ で始まらないうち（仮の値のうち）は何も替えない。
     その間は HTML に書いた今の入口（lin.ee/ScH3lKK）がそのまま使われる

   shortcut: 経路はこのページを開いた時の URL でしか見ない（別ページへ移って戻ると①扱い）。経路ごとの数が合わなければ sessionStorage に持たせる */
(() => {
  "use strict";

  /* TODO-LINE-ROUTES: 公開の前に、LINE 公式の管理画面で発行した経路別の URL 5本に差し替える */
  var ROUTES = {
    hp: "TODO-LINE-ROUTE-1-HP",
    threads: "TODO-LINE-ROUTE-2-THREADS",
    instagram: "TODO-LINE-ROUTE-3-INSTAGRAM",
    linkedin: "TODO-LINE-ROUTE-4-LINKEDIN",
    youtube: "TODO-LINE-ROUTE-5-YOUTUBE"
  };

  var src = (new URLSearchParams(window.location.search).get("utm_source") || "").toLowerCase();
  var url = Object.prototype.hasOwnProperty.call(ROUTES, src) ? ROUTES[src] : ROUTES.hp;
  if (!/^https:\/\/(lin\.ee|line\.me)\//.test(url)) return;

  document.querySelectorAll("a[data-line]").forEach(function (a) {
    a.href = url;
  });
})();
