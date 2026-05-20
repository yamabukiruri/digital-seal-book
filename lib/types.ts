// シールに付けられるモーションの種類
export type Motion = "none" | "wobble" | "float" | "pulse";

// キャンバスに貼られる 1 枚のシール (画像)
export type Sticker = {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  page: number;
  motion: Motion;
};

// 見開きページの論理サイズ (px)
export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 600;
// 表紙・裏表紙の論理サイズ (px)
export const COVER_WIDTH = 480;
export const COVER_HEIGHT = 600;
// 表紙/裏表紙に描く背表紙の幅
export const SPINE_WIDTH = 14;

// シールブックのページ番号 (0:表紙, 1:見開き, 2:裏表紙)
export const PAGE_FRONT = 0;
export const PAGE_SPREAD = 1;
export const PAGE_BACK = 2;
export const TOTAL_PAGES = 3;
export const LAST_PAGE = PAGE_BACK;

// ページ番号から論理サイズを返す
export const pageDimensions = (page: number) => {
  if (page === PAGE_SPREAD) return { width: STAGE_WIDTH, height: STAGE_HEIGHT };
  return { width: COVER_WIDTH, height: COVER_HEIGHT };
};
