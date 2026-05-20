"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  BookOpen,
  Download,
  Frame,
  ImagePlus,
  SmilePlus,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import { useBookStore } from "@/stores/book-store";
import {
  CANVAS_MAX_SIZE,
  CANVAS_MIN_SIZE,
  CANVAS_PRESETS,
  useCollageStore,
  type CanvasPreset,
  type CanvasSize,
} from "@/stores/collage-store";
import { useExportStore } from "@/stores/export-store";
import { spinePalette, theme } from "@/lib/theme";
import { md, type Sx } from "@/lib/sx";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";

const ICON_SIZE = 20;

// File → DataURL & 画像実寸を取り出すユーティリティ
// シール/背景の追加時に、Konva に渡す src と元画像サイズを取得するために使う
const readImage = (
  file: File,
): Promise<{ src: string; width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () =>
        resolve({ src, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = src;
    };
    reader.readAsDataURL(file);
  });

// サイドバー項目の見た目バリアント (通常 / 強調)
type Tone = "plain" | "prominent";

const itemBaseSx: Sx = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  paddingLeft: "0.5rem",
  paddingRight: "0.5rem",
  paddingTop: "0.5rem",
  paddingBottom: "0.5rem",
  borderRadius: theme.radii.md,
  transition: "background-color 150ms, color 150ms",
  cursor: "pointer",
  fontSize: "0.875rem",
  fontWeight: 500,
  justifyContent: "center",
  [md]: {
    paddingLeft: "0.75rem",
    paddingRight: "0.75rem",
    justifyContent: "flex-start",
  },
};

const labelSx: Sx = {
  display: "none",
  [md]: { display: "inline" },
};

const sxFor = (tone: Tone, active: boolean): Sx => {
  if (tone === "prominent") {
    return {
      ...itemBaseSx,
      backgroundColor: active
        ? theme.colors.primaryHover
        : theme.colors.primary,
      color: theme.colors.surface,
      boxShadow: theme.shadows.soft,
      "&:hover": { backgroundColor: theme.colors.primaryHover },
    };
  }
  return {
    ...itemBaseSx,
    color: active ? theme.colors.primaryText : theme.colors.text,
    backgroundColor: active ? theme.colors.primarySoft : "transparent",
    "&:hover": {
      backgroundColor: active
        ? theme.colors.primarySoft
        : theme.colors.surfaceMuted,
    },
  };
};

// サイドバー上の 1 項目 (アイコン + ラベル)。狭い画面ではアイコンのみになる
function SidebarButton({
  icon,
  label,
  active,
  onClick,
  tone = "plain",
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  tone?: Tone;
}) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={label}
      sx={sxFor(tone, active ?? false)}
    >
      <Box sx={{ flexShrink: 0 }}>{icon}</Box>
      <Text as="span" variant="body" sx={labelSx}>
        {label}
      </Text>
    </Box>
  );
}

// クリックでファイルピッカーを開くサイドバー項目 (素材追加・背景追加用)
function SidebarUploadButton({
  icon,
  label,
  accept,
  multiple,
  onFiles,
  tone = "plain",
}: {
  icon: ReactNode;
  label: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  tone?: Tone;
}) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) onFiles(files);
    e.target.value = "";
  };
  return (
    <Box as="label" title={label} sx={sxFor(tone, false)}>
      <Box sx={{ flexShrink: 0 }}>{icon}</Box>
      <Text as="span" variant="body" sx={labelSx}>
        {label}
      </Text>
      <Box
        as="input"
        type="file"
        accept={accept}
        multiple={multiple}
        sx={{ display: "none" }}
        onChange={handleChange}
      />
    </Box>
  );
}

const popoverContainerSx: Sx = {
  position: "absolute",
  left: "100%",
  top: 0,
  marginLeft: "0.5rem",
  zIndex: 40,
  backgroundColor: theme.colors.surface,
  border: `1px solid ${theme.colors.surfaceBorder}`,
  borderRadius: theme.radii.md,
  boxShadow: theme.shadows.card,
  padding: "0.75rem",
  minWidth: "200px",
};

// クリックで右側にポップオーバーを開くサイドバー項目 (背表紙色・キャンバスサイズ・ダウンロード)
function SidebarPopover({
  icon,
  label,
  children,
  tone = "plain",
}: {
  icon: ReactNode;
  label: string;
  children: (close: () => void) => ReactNode;
  tone?: Tone;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // ポップオーバー外をクリックしたら閉じる
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <Box ref={ref} sx={{ position: "relative" }}>
      <SidebarButton
        icon={icon}
        label={label}
        active={open}
        onClick={() => setOpen((v) => !v)}
        tone={tone}
      />
      {open && <Box sx={popoverContainerSx}>{children(() => setOpen(false))}</Box>}
    </Box>
  );
}

// 背表紙の色を選ぶポップオーバー (シールブックモードのみ表示)
function SpineColorContent({ onClose }: { onClose: () => void }) {
  const spineColor = useBookStore((s) => s.spineColor);
  const setSpineColor = useBookStore((s) => s.setSpineColor);
  return (
    <Stack gap="xs">
      <Text variant="small" tone="muted">
        背表紙の色
      </Text>
      <Box sx={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
        {spinePalette.map((entry) => {
          const selected = entry.value === spineColor;
          return (
            <Box
              key={entry.value}
              as="button"
              type="button"
              onClick={() => {
                setSpineColor(entry.value);
                onClose();
              }}
              aria-label={entry.name}
              title={entry.name}
              aria-pressed={selected}
              sx={{
                width: "1.75rem",
                height: "1.75rem",
                borderRadius: theme.radii.pill,
                border: `2px solid ${
                  selected ? theme.colors.primary : theme.colors.surfaceBorder
                }`,
                transition: "transform 150ms",
                cursor: "pointer",
                backgroundColor: entry.value,
                "&:hover": { transform: "scale(1.1)" },
              }}
            />
          );
        })}
      </Box>
    </Stack>
  );
}

const PRESET_ORDER: Exclude<CanvasPreset, "custom">[] = [
  "square",
  "portrait",
  "landscape",
];

// custom サイズ入力値を許容範囲内の整数に丸める
const clampSize = (value: number) =>
  Math.max(CANVAS_MIN_SIZE, Math.min(CANVAS_MAX_SIZE, Math.round(value)));

const presetButtonSx = (active: boolean): Sx => ({
  width: "100%",
  textAlign: "left",
  paddingLeft: "0.75rem",
  paddingRight: "0.75rem",
  paddingTop: "0.5rem",
  paddingBottom: "0.5rem",
  borderRadius: theme.radii.sm,
  fontSize: "0.875rem",
  cursor: "pointer",
  transition: "background-color 150ms, color 150ms",
  backgroundColor: active ? theme.colors.primary : "transparent",
  color: active ? theme.colors.surface : theme.colors.text,
  "&:hover": {
    backgroundColor: active
      ? theme.colors.primary
      : theme.colors.surfaceMuted,
  },
});

// コラージュのキャンバスサイズを選ぶポップオーバー (プリセット + custom 入力)
function CanvasSizeContent({ onClose }: { onClose: () => void }) {
  const canvasSize = useCollageStore((s) => s.canvasSize);
  const setCanvasSize = useCollageStore((s) => s.setCanvasSize);
  const [customWidth, setCustomWidth] = useState(canvasSize.width);
  const [customHeight, setCustomHeight] = useState(canvasSize.height);

  // 外でサイズが変わった (プリセット適用など) ときに custom 入力欄も追従させる
  useEffect(() => {
    setCustomWidth(canvasSize.width);
    setCustomHeight(canvasSize.height);
  }, [canvasSize.width, canvasSize.height]);

  // プリセットを選ぶとサイズを適用してポップオーバーを閉じる
  const applyPreset = (preset: Exclude<CanvasPreset, "custom">) => {
    const dim = CANVAS_PRESETS[preset];
    setCanvasSize({ preset, width: dim.width, height: dim.height });
    onClose();
  };

  // 「適用」ボタンで custom 値を反映する (閉じずに残す)
  const applyCustom = () => {
    const next: CanvasSize = {
      preset: "custom",
      width: clampSize(customWidth),
      height: clampSize(customHeight),
    };
    setCanvasSize(next);
  };

  return (
    <Stack gap="xs" sx={{ minWidth: "220px" }}>
      <Text variant="small" tone="muted">
        キャンバスサイズ
      </Text>
      {PRESET_ORDER.map((preset) => {
        const dim = CANVAS_PRESETS[preset];
        const active =
          canvasSize.preset === preset &&
          canvasSize.width === dim.width &&
          canvasSize.height === dim.height;
        return (
          <Box
            key={preset}
            as="button"
            type="button"
            onClick={() => applyPreset(preset)}
            aria-pressed={active}
            sx={presetButtonSx(active)}
          >
            {dim.label} ({dim.width}×{dim.height})
          </Box>
        );
      })}
      <Box
        sx={{
          borderTop: `1px solid ${theme.colors.surfaceBorder}`,
          marginTop: "0.25rem",
          paddingTop: "0.5rem",
        }}
      >
        <Text variant="small" tone="muted">
          カスタム
        </Text>
        <Stack
          direction="row"
          gap="xs"
          align="center"
          sx={{ marginTop: "0.25rem" }}
        >
          <Input
            type="number"
            min={CANVAS_MIN_SIZE}
            max={CANVAS_MAX_SIZE}
            value={customWidth}
            onChange={(e) => setCustomWidth(Number(e.target.value))}
            sx={{ width: "5rem" }}
            aria-label="幅"
          />
          <Text variant="small" tone="muted">
            ×
          </Text>
          <Input
            type="number"
            min={CANVAS_MIN_SIZE}
            max={CANVAS_MAX_SIZE}
            value={customHeight}
            onChange={(e) => setCustomHeight(Number(e.target.value))}
            sx={{ width: "5rem" }}
            aria-label="高さ"
          />
          <Box
            as="button"
            type="button"
            onClick={applyCustom}
            sx={{
              paddingLeft: "0.75rem",
              paddingRight: "0.75rem",
              paddingTop: "0.25rem",
              paddingBottom: "0.25rem",
              borderRadius: theme.radii.pill,
              backgroundColor: theme.colors.primary,
              color: theme.colors.surface,
              fontSize: "0.875rem",
              cursor: "pointer",
              "&:hover": { backgroundColor: theme.colors.primaryHover },
            }}
          >
            適用
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}

// PNG / GIF のダウンロードを行うポップオーバー。実体は export-store 経由でキャンバスに委譲
function DownloadContent({ onClose }: { onClose: () => void }) {
  const exportPng = useExportStore((s) => s.exportPng);
  const exportGif = useExportStore((s) => s.exportGif);
  const isExportingGif = useExportStore((s) => s.isExportingGif);

  const onPng = () => {
    exportPng?.();
    onClose();
  };

  const onGif = async () => {
    if (!exportGif || isExportingGif) return;
    try {
      await exportGif();
    } finally {
      onClose();
    }
  };

  const downloadItemSx: Sx = {
    width: "100%",
    textAlign: "left",
    paddingLeft: "0.75rem",
    paddingRight: "0.75rem",
    paddingTop: "0.5rem",
    paddingBottom: "0.5rem",
    borderRadius: theme.radii.sm,
    fontSize: "0.875rem",
    cursor: "pointer",
    transition: "background-color 150ms",
    color: theme.colors.text,
    "&:hover": { backgroundColor: theme.colors.surfaceMuted },
    "&:disabled": { opacity: 0.5, cursor: "not-allowed" },
  };

  return (
    <Stack gap="xs" sx={{ minWidth: "160px" }}>
      <Text variant="small" tone="muted">
        ダウンロード
      </Text>
      <Box
        as="button"
        type="button"
        onClick={onPng}
        disabled={!exportPng}
        sx={downloadItemSx}
      >
        PNG で保存
      </Box>
      <Box
        as="button"
        type="button"
        onClick={onGif}
        disabled={!exportGif || isExportingGif}
        sx={downloadItemSx}
      >
        {isExportingGif ? "GIF 生成中..." : "GIF で保存"}
      </Box>
    </Stack>
  );
}

const asideSx: Sx = {
  position: "fixed",
  left: 0,
  top: 0,
  height: "100%",
  width: "3rem",
  backgroundColor: theme.colors.surface,
  borderRight: `1px solid ${theme.colors.surfaceBorder}`,
  zIndex: 30,
  display: "flex",
  flexDirection: "column",
  padding: "0.25rem",
  gap: "0.25rem",
  [md]: {
    width: "14rem",
    padding: "0.5rem",
  },
};

const titleBlockSx: Sx = {
  paddingLeft: "0.5rem",
  paddingRight: "0.5rem",
  paddingTop: "0.75rem",
  paddingBottom: "0.75rem",
  borderBottom: `1px solid ${theme.colors.surfaceBorder}`,
  marginBottom: "0.5rem",
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  justifyContent: "center",
  [md]: {
    paddingLeft: "0.75rem",
    paddingRight: "0.75rem",
    justifyContent: "flex-start",
  },
};

// 画面左端に常駐するサイドバー。素材追加・背景追加・モード別オプション・ダウンロードを並べる
export default function Sidebar() {
  const mode = useAppStore((s) => s.mode);

  // 選択されたファイル群を読み込み、現在のモードのストアにシールとして追加する
  const handleStickerUpload = async (files: File[]) => {
    for (const file of files) {
      const { src, width, height } = await readImage(file);
      if (mode === "book") {
        useBookStore.getState().addSticker(src, width, height);
      } else {
        useCollageStore.getState().addSticker(src, width, height);
      }
    }
  };

  // 最初の 1 枚を読み込み、現在のモードのストアに背景として設定する
  const handleBackgroundUpload = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const { src } = await readImage(file);
    if (mode === "book") {
      useBookStore.getState().setBackgroundForCurrentPage(src);
    } else {
      useCollageStore.getState().setBackground(src);
    }
  };

  return (
    <Box as="aside" sx={asideSx}>
      <Box sx={titleBlockSx}>
        <Sparkles
          size={ICON_SIZE}
          style={{ color: theme.colors.primary, flexShrink: 0 }}
        />
        <Text as="span" variant="title" tone="primary" sx={labelSx}>
          Seal Book
        </Text>
      </Box>

      <SidebarUploadButton
        icon={<SmilePlus size={ICON_SIZE} />}
        label="素材追加"
        accept="image/*"
        multiple
        onFiles={handleStickerUpload}
      />

      <SidebarUploadButton
        icon={<ImagePlus size={ICON_SIZE} />}
        label="背景追加"
        accept="image/*"
        onFiles={handleBackgroundUpload}
      />

      {mode === "book" && (
        <SidebarPopover icon={<BookOpen size={ICON_SIZE} />} label="背表紙">
          {(close) => <SpineColorContent onClose={close} />}
        </SidebarPopover>
      )}

      {mode === "collage" && (
        <SidebarPopover icon={<Frame size={ICON_SIZE} />} label="キャンバスサイズ">
          {(close) => <CanvasSizeContent onClose={close} />}
        </SidebarPopover>
      )}

      <Box
        aria-hidden
        sx={{
          marginTop: "0.5rem",
          marginBottom: "0.5rem",
          borderTop: `1px solid ${theme.colors.surfaceBorder}`,
        }}
      />

      <SidebarPopover icon={<Download size={ICON_SIZE} />} label="ダウンロード">
        {(close) => <DownloadContent onClose={close} />}
      </SidebarPopover>
    </Box>
  );
}
