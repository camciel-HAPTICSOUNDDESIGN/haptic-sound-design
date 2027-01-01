# 冬至点の方位盤

冬至点を基準に、複数の方位術の吉方位を重ねて見る静的ページ（`houi` ブランチ）。レーベルページ（`main`）とは独立。

- `index.html` … 画面と計算
- `geo.js` … 海岸線・県境（国土地理院「地球地図日本」を加工）と役所の位置（localgovjp, CC0）
- 地図は国土地理院の地理院タイル、道順はGoogleマップへのリンク
- `functions/resolve.js` … Googleマップの短い共有リンクを長いURLに戻す（Cloudflare Pages Functions）
- 住所の検索は国土地理院の住所検索を利用
- 設定と出発地は利用者の端末内（localStorage）にだけ保存

この枝は `main` に統合しない。
