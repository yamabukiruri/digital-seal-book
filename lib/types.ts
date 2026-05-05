export type Motion = "none" | "wobble" | "float" | "pulse";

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

export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 600;
export const COVER_WIDTH = 480;
export const COVER_HEIGHT = 600;
export const SPINE_WIDTH = 14;

export const PAGE_FRONT = 0;
export const PAGE_SPREAD = 1;
export const PAGE_BACK = 2;
export const TOTAL_PAGES = 3;
export const LAST_PAGE = PAGE_BACK;

export const pageDimensions = (page: number) => {
  if (page === PAGE_SPREAD) return { width: STAGE_WIDTH, height: STAGE_HEIGHT };
  return { width: COVER_WIDTH, height: COVER_HEIGHT };
};
