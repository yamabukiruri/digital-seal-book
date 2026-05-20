"use client";

import { useEffect, useRef } from "react";
import { Image as KonvaImage, Transformer } from "react-konva";
import useImage from "use-image";
import Konva from "konva";
import type { Sticker } from "@/lib/types";
import { motionTransformAt } from "@/lib/motion";

type Props = {
  sticker: Sticker;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<Sticker>) => void;
};

// キャンバスに 1 枚のシール (画像) を描き、ドラッグ・拡縮・回転・モーション再生を担う
export default function StickerImage({ sticker, isSelected, onSelect, onChange }: Props) {
  const [img] = useImage(sticker.src, "anonymous");
  const shapeRef = useRef<Konva.Image>(null);
  const trRef = useRef<Konva.Transformer>(null);
  // アニメーションで使う「静止状態の値」。毎フレーム参照する一方で、再 effect は走らせたくないので ref
  const baseRef = useRef(sticker);

  // 親 props の更新を baseRef にも反映する (アニメーション中も最新の位置・回転を使うため)
  useEffect(() => {
    baseRef.current = sticker;
  }, [sticker]);

  // 選択中だけ Transformer を画像に紐付けて、リサイズ・回転ハンドルを表示する
  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  // motion が設定されている間、Konva.Animation で毎フレーム位置・回転・スケールを差し込む
  // 選択中も動かす。ただしドラッグ中・トランスフォーム中は競合するのでスキップする
  useEffect(() => {
    if (sticker.motion === "none") return;
    const node = shapeRef.current;
    if (!node) return;
    const layer = node.getLayer();
    if (!layer) return;

    let transforming = false;
    const onTransformStart = () => {
      transforming = true;
    };
    const onTransformEnd = () => {
      transforming = false;
    };
    node.on("transformstart", onTransformStart);
    node.on("transformend", onTransformEnd);

    const anim = new Konva.Animation((frame) => {
      if (!frame) return;
      if (node.isDragging() || transforming) return;
      const base = baseRef.current;
      const t = motionTransformAt(base.motion, frame.time);
      node.rotation(base.rotation + t.rotationOffsetDeg);
      node.y(base.y + t.yOffsetPx);
      node.scaleX(t.scale);
      node.scaleY(t.scale);
    }, layer);
    anim.start();

    return () => {
      anim.stop();
      node.off("transformstart", onTransformStart);
      node.off("transformend", onTransformEnd);
      const base = baseRef.current;
      node.rotation(base.rotation);
      node.y(base.y);
      node.scaleX(1);
      node.scaleY(1);
      layer.batchDraw();
    };
  }, [sticker.motion]);

  return (
    <>
      <KonvaImage
        ref={shapeRef}
        id={sticker.id}
        image={img}
        x={sticker.x}
        y={sticker.y}
        width={sticker.width}
        height={sticker.height}
        rotation={sticker.rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        // ドラッグ中もストアを更新する (オーバーレイ・モーションが追従するため)
        onDragMove={(e) => {
          onChange({ x: e.target.x(), y: e.target.y() });
        }}
        onDragEnd={(e) => {
          onChange({ x: e.target.x(), y: e.target.y() });
        }}
        // リサイズ・回転終了時に scaleX/Y を 1 に戻し、width/height に畳み込んで保存する
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(20, node.width() * scaleX),
            height: Math.max(20, node.height() * scaleY),
          });
        }}
      />
      {/* 最小サイズ 20px を下回るリサイズは拒否する */}
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
          }}
        />
      )}
    </>
  );
}
