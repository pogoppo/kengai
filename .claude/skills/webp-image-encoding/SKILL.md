---
name: webp-image-encoding
description: このプロジェクトのコンテンツの画像をWebPに変換・再圧縮するときのエンコード設定。記事画像の追加、画像の変換・圧縮・最適化を行うときに使う。UI等で使う画像には適用しない。
---

# WebP画像のエンコード設定

| 項目 | 値 |
|---|---|
| エンコーダー | libwebp |
| quality | 80 |
| effort | 6 |

- 品質値の意味はエンコーダーごとに異なるため、libwebpベースのツールで変換する
- effortは、libwebpでいう `method`（0〜6）にあたる。cwebpでは `-m 6`
- cwebpで変換する場合の例: `cwebp -q 80 -m 6 input.png -o output.webp`
