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
  Layers,
  SmilePlus,
  Sparkles,
} from "lucide-react";
import { useAppStore, type AppMode } from "@/stores/app-store";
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
import { spinePalette } from "@/lib/theme";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";

const ICON_SIZE = 20;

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

type Tone = "plain" | "prominent";

const itemBaseClass =
  "w-full flex items-center gap-3 px-2 md:px-3 py-2 rounded-md transition-colors cursor-pointer text-sm font-medium justify-center md:justify-start";
const labelClass = "hidden md:inline";

const classFor = (tone: Tone, active: boolean) => {
  if (tone === "prominent") {
    return `${itemBaseClass} ${
      active
        ? "bg-primary-hover text-surface shadow-soft"
        : "bg-primary text-surface hover:bg-primary-hover shadow-soft"
    }`;
  }
  return `${itemBaseClass} ${
    active
      ? "bg-primary-soft text-primary-text hover:bg-primary-soft"
      : "text-text hover:bg-surface-muted"
  }`;
};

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
      className={classFor(tone, active ?? false)}
    >
      <Box className="flex-shrink-0">{icon}</Box>
      <Text as="span" variant="body" className={labelClass}>
        {label}
      </Text>
    </Box>
  );
}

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
    <Box as="label" title={label} className={classFor(tone, false)}>
      <Box className="flex-shrink-0">{icon}</Box>
      <Text as="span" variant="body" className={labelClass}>
        {label}
      </Text>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
    </Box>
  );
}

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

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <Box ref={ref} className="relative">
      <SidebarButton
        icon={icon}
        label={label}
        active={open}
        onClick={() => setOpen((v) => !v)}
        tone={tone}
      />
      {open && (
        <Box className="absolute left-full top-0 ml-2 z-40 bg-surface border border-surface-border rounded-md shadow-card p-3 min-w-[200px]">
          {children(() => setOpen(false))}
        </Box>
      )}
    </Box>
  );
}

function SpineColorContent({ onClose }: { onClose: () => void }) {
  const spineColor = useBookStore((s) => s.spineColor);
  const setSpineColor = useBookStore((s) => s.setSpineColor);
  return (
    <Stack gap="xs">
      <Text variant="small" tone="muted">
        背表紙の色
      </Text>
      <Box className="flex gap-1.5 flex-wrap">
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
              className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                selected ? "border-primary" : "border-surface-border"
              }`}
              style={{ backgroundColor: entry.value }}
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

const clampSize = (value: number) =>
  Math.max(CANVAS_MIN_SIZE, Math.min(CANVAS_MAX_SIZE, Math.round(value)));

function CanvasSizeContent({ onClose }: { onClose: () => void }) {
  const canvasSize = useCollageStore((s) => s.canvasSize);
  const setCanvasSize = useCollageStore((s) => s.setCanvasSize);
  const [customWidth, setCustomWidth] = useState(canvasSize.width);
  const [customHeight, setCustomHeight] = useState(canvasSize.height);

  useEffect(() => {
    setCustomWidth(canvasSize.width);
    setCustomHeight(canvasSize.height);
  }, [canvasSize.width, canvasSize.height]);

  const applyPreset = (preset: Exclude<CanvasPreset, "custom">) => {
    const dim = CANVAS_PRESETS[preset];
    setCanvasSize({ preset, width: dim.width, height: dim.height });
    onClose();
  };

  const applyCustom = () => {
    const next: CanvasSize = {
      preset: "custom",
      width: clampSize(customWidth),
      height: clampSize(customHeight),
    };
    setCanvasSize(next);
  };

  return (
    <Stack gap="xs" className="min-w-[220px]">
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
            className={`w-full text-left px-3 py-2 rounded-sm text-sm cursor-pointer transition-colors ${
              active
                ? "bg-primary text-surface"
                : "text-text hover:bg-surface-muted"
            }`}
          >
            {dim.label} ({dim.width}×{dim.height})
          </Box>
        );
      })}
      <Box className="border-t border-surface-border mt-1 pt-2">
        <Text variant="small" tone="muted">
          カスタム
        </Text>
        <Stack direction="row" gap="xs" align="center" className="mt-1">
          <Input
            type="number"
            min={CANVAS_MIN_SIZE}
            max={CANVAS_MAX_SIZE}
            value={customWidth}
            onChange={(e) => setCustomWidth(Number(e.target.value))}
            className="w-20"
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
            className="w-20"
            aria-label="高さ"
          />
          <Box
            as="button"
            type="button"
            onClick={applyCustom}
            className="px-3 py-1 rounded-pill bg-primary text-surface text-sm hover:bg-primary-hover cursor-pointer"
          >
            適用
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}

const FORMATS: { id: AppMode; label: string }[] = [
  { id: "book", label: "本" },
  { id: "collage", label: "コラージュ" },
];

function FormatContent({ onClose }: { onClose: () => void }) {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  return (
    <Stack gap="xs" className="min-w-[140px]">
      <Text variant="small" tone="muted">
        フォーマット
      </Text>
      {FORMATS.map((f) => {
        const active = mode === f.id;
        return (
          <Box
            key={f.id}
            as="button"
            type="button"
            onClick={() => {
              setMode(f.id);
              onClose();
            }}
            aria-pressed={active}
            className={`w-full text-left px-3 py-2 rounded-sm text-sm cursor-pointer transition-colors ${
              active
                ? "bg-primary text-surface"
                : "text-text hover:bg-surface-muted"
            }`}
          >
            {f.label}
          </Box>
        );
      })}
    </Stack>
  );
}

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

  const itemClass =
    "w-full text-left px-3 py-2 rounded-sm text-sm cursor-pointer transition-colors text-text hover:bg-surface-muted disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <Stack gap="xs" className="min-w-[160px]">
      <Text variant="small" tone="muted">
        ダウンロード
      </Text>
      <Box
        as="button"
        type="button"
        onClick={onPng}
        disabled={!exportPng}
        className={itemClass}
      >
        PNG で保存
      </Box>
      <Box
        as="button"
        type="button"
        onClick={onGif}
        disabled={!exportGif || isExportingGif}
        className={itemClass}
      >
        {isExportingGif ? "GIF 生成中..." : "GIF で保存"}
      </Box>
    </Stack>
  );
}

export default function Sidebar() {
  const mode = useAppStore((s) => s.mode);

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
    <Box
      as="aside"
      className="fixed left-0 top-0 h-full w-12 md:w-56 bg-surface border-r border-surface-border z-30 flex flex-col p-1 md:p-2 gap-1"
    >
      <Box className="px-2 md:px-3 py-3 border-b border-surface-border mb-2 flex items-center gap-2 justify-center md:justify-start">
        <Sparkles size={ICON_SIZE} className="text-primary flex-shrink-0" />
        <Text as="span" variant="title" tone="primary" className={labelClass}>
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

      <SidebarPopover icon={<Layers size={ICON_SIZE} />} label="フォーマット">
        {(close) => <FormatContent onClose={close} />}
      </SidebarPopover>

      <Box className="my-2 border-t border-surface-border" aria-hidden />

      <SidebarPopover icon={<Download size={ICON_SIZE} />} label="ダウンロード">
        {(close) => <DownloadContent onClose={close} />}
      </SidebarPopover>
    </Box>
  );
}
