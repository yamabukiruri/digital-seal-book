"use client";

import { useEffect, type ReactNode } from "react";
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay-scrim"
      onClick={onCancel}
    >
      <Box
        className="bg-surface rounded-md shadow-card max-w-sm w-full p-6"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <Box className="flex flex-col gap-2">
          <Text variant="title" tone="primary">
            {title}
          </Text>
          {description && (
            <Text variant="body" tone="muted">
              {description}
            </Text>
          )}
        </Box>
        <Box className="flex gap-2 justify-end mt-6">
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
