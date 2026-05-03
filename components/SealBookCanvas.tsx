"use client";

import { useEffect, useRef } from "react";
import { Stage, Layer, Rect, Line, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type Konva from "konva";
import { useStickerStore } from "@/stores/stickerStore";
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/lib/types";
import StickerImage from "./StickerImage";

type Props = {
  stageRef: React.RefObject<Konva.Stage | null>;
};

function Background() {
  const background = useStickerStore((s) => s.background);
  const [img] = useImage(background ?? "", "anonymous");
  if (!background || !img) return null;

  const ratio = Math.min(STAGE_WIDTH / img.width, STAGE_HEIGHT / img.height);
  const w = img.width * ratio;
  const h = img.height * ratio;
  return (
    <KonvaImage
      image={img}
      x={(STAGE_WIDTH - w) / 2}
      y={(STAGE_HEIGHT - h) / 2}
      width={w}
      height={h}
      listening={false}
      opacity={0.95}
    />
  );
}

export default function SealBookCanvas({ stageRef }: Props) {
  const stickers = useStickerStore((s) => s.stickers);
  const selectedId = useStickerStore((s) => s.selectedId);
  const select = useStickerStore((s) => s.select);
  const updateSticker = useStickerStore((s) => s.updateSticker);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onResize = () => {
      const el = containerRef.current;
      const stage = stageRef.current;
      if (!el || !stage) return;
      const scale = Math.min(el.clientWidth / STAGE_WIDTH, 1);
      stage.scale({ x: scale, y: scale });
      stage.width(STAGE_WIDTH * scale);
      stage.height(STAGE_HEIGHT * scale);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [stageRef]);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage()) {
      select(null);
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-[960px] mx-auto">
      <div className="rounded-2xl overflow-hidden shadow-lg border border-pink-200/60 bg-white">
        <Stage
          ref={stageRef}
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          onMouseDown={handleStageClick}
          onTouchStart={handleStageClick}
        >
          <Layer listening={false}>
            <Rect x={0} y={0} width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="#fffaf3" />
            <Rect x={0} y={0} width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="#fde7f0" opacity={0.25} />
            <Line
              points={[STAGE_WIDTH / 2, 8, STAGE_WIDTH / 2, STAGE_HEIGHT - 8]}
              stroke="#e9c8d5"
              strokeWidth={2}
              dash={[6, 6]}
            />
          </Layer>
          <Layer>
            <Background />
          </Layer>
          <Layer>
            {stickers.map((sticker) => (
              <StickerImage
                key={sticker.id}
                sticker={sticker}
                isSelected={sticker.id === selectedId}
                onSelect={() => select(sticker.id)}
                onChange={(patch) => updateSticker(sticker.id, patch)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
