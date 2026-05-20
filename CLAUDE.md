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
- 短いユーティリティは `className`、込み入った/動的なスタイルは `sx` (下記) と使い分ける

## sx プロパティ (CSS-in-JS, Emotion ベース)
- `components/ui/` の各プリミティブ (`Box`, `Stack`, `Text`, `Button`, `UploadButton`) は `sx` を受け取る
- MUI の `sx` と同じ感覚で CSS-in-JS のオブジェクトを書ける
- 色やサイズなどは sx 内でも `lib/theme.ts` を import して参照する。hex/rgb の直接記述は禁止のルールはそのまま
- `className` (Tailwind) との併用可

例:
```tsx
import { theme } from "@/lib/theme";

<Box sx={{
  display: "flex",
  gap: "1rem",
  backgroundColor: theme.colors.primary,
  borderRadius: theme.radii.md,
  "&:hover": { opacity: 0.8 },
}}>
```

## コメント
- **関数 / useEffect / 主要ブロック単位で、1 行の簡潔な日本語コメントを付ける**。目的は「何をする処理か」がパッと見で分かるようにすること
- コメントは対象の直前 1 行に置く (`// ...`)。複数行コメント (`/* ... */`) は使わない
- なぜそうしたかが非自明な場合は、WHAT のコメントの次の行に WHY を 1 行で追記する
- 自明な一行や、ローカル変数の代入など細かい単位には付けない (ノイズになる)

例:
```tsx
// 選択中のシールにドラッグ追従するアニメーションを起動する
useEffect(() => { /* ... */ }, [sticker.motion]);

// 用紙外クリックでも選択を解除する
// Stage の onMouseDown だけだと余白クリックを拾えないため document に張る
useEffect(() => { /* ... */ }, [select]);
```

## コミットメッセージ規約
ユーザーから「コミットメッセージ考えて」と依頼された場合、`git diff --cached` を読んで以下のルールでメッセージ案を提示する。

### 形式
- **Conventional Commits 準拠**。件名の冒頭に種別 prefix を付ける
- **日本語** で書く (このプロジェクトは日本語ベース)
- **件名は50字以内**を目安に短く要約
- 自分で勝手に `git commit` は実行しない。**メッセージ案を提示するだけ** (実際のコミットはユーザーが行う)

### prefix 一覧
- `feat`: 新機能・機能追加
- `fix`: バグ修正
- `refactor`: 動作を変えない構造変更
- `style`: 見た目・UI 調整
- `docs`: ドキュメントのみの変更
- `chore`: 依存追加、設定変更、ビルド周りなど雑務
- `test`: テストの追加・修正

### 本文を書くべき場合
変更が**自明でないとき**は、件名の下に空行を挟んで本文を書く。本文では特に **「なぜそうしたか」** を書く。「何を変えたか」は diff を読めば分かるので、書くなら一行要約に留める。

本文に含めると価値が上がる要素:
- **判断の背景・きっかけ** (例: 「前回の実装は誤判断。`hasFooPermission` で防御されていた」)
- **影響範囲** (修正対象の箇条書き)
- **意図的に対象外にしたもの と その理由** (例: 「仕入伝票は防御がないため取り消しのまま維持」)
- **トレードオフ・既知の制限**

### 良い例
```
fix: シール移動時に削除ボタンが追従しない問題を修正

ドラッグ中は Konva がノードを直接動かすだけで、ストアの x/y は
onDragEnd でしか更新されないため、HTML オーバーレイの × ボタンが
取り残されていた。onDragMove でも updateSticker を呼ぶようにする。
```

```
feat: 表表紙/見開き/裏表紙を独立に編集できるようにする

各ページに固有の背景画像とシール群を持たせ、左右の矢印で行き来できる
ようにする。FAB は「シールを追加」「背景を変える」の2ボタンに統合し、
現在表示中のページに対して動作する。

主な変更:
- Sticker 型に page フィールドを追加
- store の background を pages 配列に変更
- SealBookCanvas を 3 つの PageStage に分割
- ページ番号インジケータをキャンバス下に表示
```

### 避けたい例
- `基本操作の修正` — 何の操作か、修正なのか機能追加なのか不明
- `更新` `修正` 一語のみ
- 巨大な変更を一行で済ませる
- prefix が無く、種別が分からない
