# 断捨離帖 (Danshari-cho)

手放したモノと、失ったお金の記録アプリ。次の買い物への戒めとして使います。

## 機能

- **登録**: 品名・買値・回収率(0〜10割)・手放せた理由・自分への戒めメモ
- **戒め(ダッシュボード)**: 累計損失、最大要因の理由と対策アドバイス、理由別の損失内訳
- **記録一覧**: 過去ログの表示と削除
- **永続化**: ブラウザの localStorage に保存

## 開発

```bash
npm install
npm run dev
```

ブラウザで表示された URL を開くと動作します。

## ビルド

```bash
npm run build
npm run preview
```

## GitHub へのプッシュ

```bash
git init
git add .
git commit -m "Initial commit: 断捨離帖"
git branch -M main
git remote add origin <あなたのリポジトリURL>
git push -u origin main
```

GitHub CLI (`gh`) があれば、リポジトリ作成も含めて以下で一気に実行できます:

```bash
gh repo create danshari-cho --private --source=. --push
```

## 技術構成

- React 18 (単一 JSX ファイル)
- Vite
- Google Fonts: Shippori Mincho, Zen Kaku Gothic New
