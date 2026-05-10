# ミストコレクター ROIシミュレーション

フィルター式 vs フィルターレス（SMGシリーズ）の投資対効果を試算するインタラクティブなダッシュボードです。

## 公開（デプロイ）手順

### 必要なもの
- GitHubアカウント（無料）
- Vercelアカウント（無料・GitHubでログイン可能）

### 手順

1. **GitHubで新しいリポジトリを作成**
   - リポジトリ名は何でもOK（例：`roi-simulator`）
   - Public/Privateどちらでも可

2. **このフォルダの中身をすべてアップロード**
   - GitHubのリポジトリ画面で「Add file」→「Upload files」
   - フォルダの中身を全部ドラッグ＆ドロップ

3. **Vercelでデプロイ**
   - [vercel.com](https://vercel.com) にアクセス
   - 「Continue with GitHub」でログイン
   - 「Add New...」→「Project」
   - 作成したリポジトリを選択して「Import」
   - 設定はそのままで「Deploy」をクリック
   - 1〜2分で完了し、公開URLが発行されます

## ローカルで動かす場合

```bash
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開く

## ビルド（手動デプロイ用）

```bash
npm run build
```

`dist`フォルダに静的ファイルが生成されます。

## 技術スタック

- React 18
- Vite
- Tailwind CSS
- Recharts（グラフ）
- Lucide React（アイコン）
