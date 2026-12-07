# HAPTIC SOUND DESIGN

CamCIEL / HAPTIC SOUND DESIGN のレーベルページ（静的サイト）。

- `index.html` … ページ本体
- `thanks/index.html` … お問い合わせフォーム（Tally）送信後のありがとうページ
- `assets/images/` … 画像

Cloudflare Pages で公開（ビルド設定なし、出力ディレクトリはルート `/`）。

## 「02」の音響設計の切り替え

`index.html` の末尾にある `THEME_02` の値を書き換えると、Sound Design の2枚目のカードが入れ替わります。

| 値 | 内容 |
| --- | --- |
| `cymatics` | サイマティクス（クラドニ図形） |
| `histo` | ヒストレゾナンス音列（7つの音速） |
| `pbm` | PBMの光波長を音の周波数へ |
| `rife` | ライフ周波数を参照 |
| `alpha` | 微細構造定数 |
| `hero` | バーバラ・ヒーローの周波数リスト |

- 確認用：URLの末尾に `?02=histo` のように付けると、一時的にその内容で表示されます。
- 新しい設計を足すときは、`<template data-theme02="名前">` を1つ増やします。
- 検索エンジンや JavaScript オフの環境向けに、`#design-02` の中にも既定のカードを書いてあります。既定を変えたときは、ここも同じ内容にそろえてください。
