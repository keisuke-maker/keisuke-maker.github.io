# 中小企業の現場サポート｜岡部けいすけ

個人事業の事業サイト（静的HTML）。GitHub Pages で公開する。

- `index.html` — トップページ（1ページ構成）
- `privacy.html` — プライバシーポリシー
- `assets/` — CSS・favicon・画像

## 公開前チェック

1. `grep -r "TODO" index.html` が 0 件になっていること（FORM_URL・経歴・LinkedIn）
2. `assets/og.png`（OG画像）が存在すること
3. 住所・電話番号を書いていないこと
4. `node --test tests/site.test.mjs` が全部通ること（参照切れ・CSP・出さない社名・6分野の並び・LINE の経路別の入口）
5. LINE の経路別の入口5本（`assets/line-route.js` の `TODO-LINE-ROUTE-…`）と日程調整のリンク（`index.html` の `TODO-BOOKING-URL` と「（準備中）」）を本物に差し替えたこと（`grep "TODO" index.html assets/line-route.js` が0件）

SNS のプロフィールには `https://sasaegi.jp/?utm_source=threads` のように経路（threads・instagram・linkedin・youtube）をつけて載せる。経路が無い時は「HP直接・不明」の入口になる
