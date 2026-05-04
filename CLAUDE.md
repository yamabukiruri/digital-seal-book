@AGENTS.md

# プロジェクト規約

## 命名規則
- ファイル名: **ケバブケース** (例: `seal-book-canvas.tsx`, `sticker-store.ts`)
- React コンポーネントの export 名・型名: **パスカルケース** (React/TS の慣習に従う)
- 変数・関数・props 名: **キャメルケース**
- Next.js が予約しているファイル名 (`page.tsx`, `layout.tsx`, `globals.css` 等) はそのままにする

## UI プリミティブ
- 機能コードに **HTML タグを直接書かない**。`components/ui/` 配下のラッパー (`Box`, `Stack`, `Text`, `Heading`, `Button`, `UploadButton` など) を使う
- 必要なプリミティブが無いときは、生の `<div>` / `<button>` / `<input>` を直接書かずに `components/ui/` に新しいコンポーネントを追加する
- 生の HTML タグを書いてよいのは `components/ui/` のラッパー内部だけ

## デザイントークン — `lib/theme.ts` で一元管理
- 色・角丸・余白などの値は **すべて `lib/theme.ts` に集約** する
- コンポーネント内に **hex / rgb / hsl の直接記述は禁止**
- **Tailwind の色クラスを直接指定するのも禁止** (`bg-pink-500`, `text-zinc-700` 等)。テーマから生成されたセマンティックなトークン (`bg-primary`, `text-text-muted`, `bg-canvas-paper` 等) のみを使う
- `app/globals.css` は CSS 変数経由でテーマトークンを参照し、`app/layout.tsx` が `lib/theme.ts` の値を `<style>` で注入する。これにより Tailwind と実行時の値が常に同期する
- Konva (Canvas) 内の色も `lib/theme.ts` から `theme` を import して使う。Stage / Rect / Line などに hex を直接書かない

## スタイリング
- Tailwind v4 のユーティリティクラスは使ってよい。ただし色は上記のセマンティックなトークンに限る
- レイアウト用のユーティリティ (gap, padding, flex 等) は通常通り使ってよい
- コンポーネントは小さく表示専用 (presentational) に保ち、状態は `stores/` (zustand) に置く
