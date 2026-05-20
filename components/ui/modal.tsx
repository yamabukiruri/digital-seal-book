"use client";

import { useEffect, type ReactNode } from "react";
import { theme } from "@/lib/theme";
import { Box } from "./box";
import { Text } from "./text";
import { Button } from "./button";

type Props = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// 確認ダイアログ。OK / キャンセルの二択を尋ねるシンプルなモーダル
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "OK",
  cancelLabel = "キャンセル",
  destructive,
  onConfirm,
  onCancel,
}: Props) {
  // 開いている間は Escape キーでもキャンセルできるようにする
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <Box
      onClick={onCancel}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: theme.colors.overlayScrim,
      }}
    >
      <Box
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        sx={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.md,
          boxShadow: theme.shadows.card,
          maxWidth: "24rem",
          width: "100%",
          padding: "1.5rem",
        }}
      >
        <Box
          sx={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
        >
          <Text variant="title" tone="primary">
            {title}
          </Text>
          {description && (
            <Text variant="body" tone="muted">
              {description}
            </Text>
          )}
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: "0.5rem",
            justifyContent: "flex-end",
            marginTop: "1.5rem",
          }}
        >
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
