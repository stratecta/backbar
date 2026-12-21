# BACKBAR

BACKBAR（株式会社STRATECTA 美容事業部）サロン専用卸 P-UP シリーズ 商品カタログ。GitHub Pages で公開。

## 構成（2026/12/21 から）

- `index.html`：トップ。冒頭 → メーカーから探す → 各シリーズの紹介 → カテゴリーから探す
- `products.html`：全商品。メーカー → シリーズ → カテゴリーの順に絞り込み、検索もできる
- `scissors.html`：TREASURE SCISSORS（メーカー認定の担当者によるフィッティング販売。BACKBAR は営業同行まで、購入はメーカーと直接）
- `assets/site.js`：メーカーの一覧表（`MAKERS`）と共通メニュー。`assets/site.css`：その見た目

## メーカーを足すとき

1. 商品データのファイルを置く（`items.json` と同じ形。メーカーが直接販売する商品は `items_treasure.json` の形）
2. `assets/site.js` の `MAKERS` に1件足す（`kind` は `wholesale`＝卸販売、`direct`＝購入はメーカーと直接。札の文言は `kindLabel` で指定）
3. `python _tools/bake_products.py` で全商品ページの一覧を書き出し直す

ヘッダーの「メーカー別」、スマホの下部メニュー、トップの「メーカーから探す」「カテゴリーから探す」、全商品ページのタブに反映される。
