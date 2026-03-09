# autonote

画像フォルダからnote記事の下書きを自動作成するスクリプト。

- 画像をExif撮影日時順にソート・リネーム
- Claude Vision APIでタイトル・紹介文を自動生成
- Playwrightでnoteに下書き作成・画像アップロード

## セットアップ

```bash
npm install
cp .env.example .env
# .envにANTHROPIC_API_KEYを記入
```

## 初回ログイン（一度だけ）

```bash
npm run login
```

ブラウザが開くのでnoteにログインしてください。Cookie が自動保存されます。

## 使い方

```bash
# inputフォルダ内に作品フォルダを入れる
node autonote.js ./input/フォルダ名
```

## フォルダ命名ルール

`YYYYMMDD_タイトル`（例: `20250301_渋谷スタジオ`）

## 処理の流れ

1. 画像をExif撮影日時順にソート → `renamed/001.jpg, 002.jpg...` に出力
2. 順番を確認（y/n）
3. Claude APIで最初の5枚からタイトル・紹介文を生成
4. 内容を確認（y/n）
5. noteに下書き作成＋全画像アップロード
