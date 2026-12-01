// 公開前の点検（node --test tests/）。ビルドの無い静的サイトなので、壊れやすい所だけを確かめる
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const pages = ["index.html", "privacy.html", "jobs.html"];

test("ページから参照する手元のファイルが全部ある", () => {
  for (const page of pages) {
    for (const [, ref] of read(page).matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|#|\.\/$)/.test(ref)) continue;
      assert.ok(existsSync(new URL(ref.split(/[?#]/)[0], root)), `${page}: ${ref} が無い`);
    }
  }
});

test("CSP の許可（sha256）が、ページの中に直接書いたスクリプトと一致する", () => {
  for (const page of pages) {
    const html = read(page);
    const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
    for (const [, body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = createHash("sha256").update(body, "utf8").digest("base64");
      assert.ok(csp.includes(`'sha256-${hash}'`), `${page}: CSP に無いスクリプトがある`);
    }
  }
});

test("終わった商材・出さない社名が0件", () => {
  const banned = ["FastPass", "FRUOR", "Linksy", "トークジョン", "スタークス"];
  for (const p of [...pages, "assets/line-route.js"]) {
    const text = read(p);
    for (const w of banned) assert.ok(!text.includes(w), `${p} に「${w}」`);
  }
});

test("6つの分野が LINE のメニューと同じ並び", () => {
  const names = [...read("index.html").matchAll(/<span class="menu-num"[^>]*>(\d)<\/span>([^<]+)<\/h3>/g)]
    .map((m) => m[1] + m[2]);
  assert.deepEqual(names, [
    "1業務のIT化・AI活用",
    "2パソコンの守り・調査票対策",
    "3HP制作とWeb集客",
    "4国の支援制度・採用",
    "5固定費削減・手残り改善",
    "6無料の状況整理チェック・その他",
  ]);
});

test("LINE の相談ボタンが全部、経路の差し替えの対象になっている", () => {
  const html = read("index.html");
  assert.ok(html.includes('<script src="assets/line-route.js" defer></script>'), "line-route.js を読み込んでいない");
  const lineLinks = [...html.matchAll(/<a [^>]*href="https:\/\/(?:lin\.ee|line\.me)\/[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.equal(lineLinks.length, 3, "LINE のボタンはヘッダー・最初の画面・最後の3つ");
  for (const a of lineLinks) {
    assert.ok(a.includes(" data-line"), `data-line が無い: ${a}`);
    assert.ok(a.includes('href="https://lin.ee/ScH3lKK"'), `差し替え前の入口が今の入口でない: ${a}`);
  }
  // JSON-LD が壊れていない
  JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
});

// line-route.js を、偽のページの上で動かす
function runRoute(search, routes) {
  let src = read("assets/line-route.js");
  if (routes) src = src.replace(/var ROUTES = \{[\s\S]*?\};/, `var ROUTES = ${JSON.stringify(routes)};`);
  const links = [{ href: "https://lin.ee/ScH3lKK" }, { href: "https://lin.ee/ScH3lKK" }];
  vm.runInNewContext(src, {
    window: { location: { search } },
    URLSearchParams,
    document: { querySelectorAll: () => links },
  });
  return links.map((a) => a.href);
}

const filled = {
  hp: "https://lin.ee/HP",
  threads: "https://lin.ee/TH",
  instagram: "https://lin.ee/IG",
  linkedin: "https://lin.ee/LI",
  youtube: "https://line.me/R/ti/p/YT",
};

test("経路別のLINEの入口: 仮の値のうちは今の入口のまま", () => {
  assert.deepEqual(runRoute("?utm_source=threads"), ["https://lin.ee/ScH3lKK", "https://lin.ee/ScH3lKK"]);
});

test("経路別のLINEの入口: 値を入れたら経路ごとに替わる", () => {
  assert.equal(runRoute("?utm_source=threads", filled)[0], "https://lin.ee/TH");
  assert.equal(runRoute("?utm_source=YouTube", filled)[1], "https://line.me/R/ti/p/YT");
  assert.equal(runRoute("", filled)[0], "https://lin.ee/HP");
  assert.equal(runRoute("?utm_source=unknown", filled)[0], "https://lin.ee/HP");
  assert.equal(runRoute("?utm_source=__proto__", filled)[0], "https://lin.ee/HP");
});

test("経路別のLINEの入口: LINE以外の URL は入れても使わない", () => {
  assert.equal(runRoute("?utm_source=threads", { ...filled, threads: "javascript:alert(1)" })[0], "https://lin.ee/ScH3lKK");
});
