// Konva 画布：元素拖拽 + 参考线 + 选中态
import { useEffect, useRef, useState } from "react";
import {
  Stage,
  Layer,
  Line as KonvaLine,
  Circle,
  Rect,
  RegularPolygon,
  Ring,
} from "react-konva";
import type {
  AspectRatio,
  CompositionElement,
  CompositionMode,
} from "@/types/schema";
import { getGuideLines } from "@/lib/composition-detect";

interface CanvasStageProps {
  aspectRatio: AspectRatio;
  selectedMode: CompositionMode;
  elements: CompositionElement[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDragEnd: (id: string, x: number, y: number) => void;
}

// 根据 aspectRatio 在容器内适配实际像素尺寸
function fitCanvas(
  containerW: number,
  containerH: number,
  ratio: AspectRatio,
): { width: number; height: number } {
  const [w, h] = ratio.split(":").map(Number);
  const ratioVal = w / h;

  let width = Math.min(containerW, 1000);
  let height = width / ratioVal;

  // 不超过容器高度
  if (height > containerH) {
    height = containerH;
    width = height * ratioVal;
  }

  // 留出一些内边距
  const padding = 32;
  width = Math.max(200, width - padding);
  height = Math.max(150, height - padding);

  return { width, height };
}

// 单个元素渲染
function ElementShape({
  el,
  canvasW,
  canvasH,
  isSelected,
  onSelect,
  onDragEnd,
}: {
  el: CompositionElement;
  canvasW: number;
  canvasH: number;
  isSelected: boolean;
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
}) {
  const px = el.x * canvasW;
  const py = el.y * canvasH;
  // size 转像素（取画布短边的比例）
  const baseSize = el.size * Math.min(canvasW, canvasH);
  const fill = "#fafafa";
  const stroke = isSelected ? "#ffffff" : undefined;
  const strokeWidth = isSelected ? 2 : 0;

  const commonProps = {
    x: px,
    y: py,
    draggable: true,
    onClick: onSelect,
    onTap: onSelect,
    onDragEnd: (e: any) => {
      // 转换为相对坐标 0-1
      const nx = Math.max(0, Math.min(1, e.target.x() / canvasW));
      const ny = Math.max(0, Math.min(1, e.target.y() / canvasH));
      onDragEnd(nx, ny);
    },
    shadowColor: "#000",
    shadowBlur: 8,
    shadowOpacity: 0.4,
  };

  switch (el.type) {
    case "person":
      return (
        <Circle
          {...commonProps}
          radius={baseSize / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "building":
      return (
        <Rect
          {...commonProps}
          width={baseSize * 0.9}
          height={baseSize}
          offsetX={(baseSize * 0.9) / 2}
          offsetY={baseSize / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "tree":
      return (
        <RegularPolygon
          {...commonProps}
          sides={3}
          radius={baseSize / 1.6}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "sun":
      return (
        <Ring
          {...commonProps}
          outerRadius={baseSize / 2}
          innerRadius={baseSize * 0.3}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "rock":
      return (
        <RegularPolygon
          {...commonProps}
          sides={3}
          radius={baseSize / 1.8}
          rotation={180}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "door":
      return (
        <Rect
          {...commonProps}
          width={baseSize * 0.4}
          height={baseSize}
          offsetX={(baseSize * 0.4) / 2}
          offsetY={baseSize / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    default:
      return null;
  }
}

export default function CanvasStage({
  aspectRatio,
  selectedMode,
  elements,
  selectedId,
  onSelect,
  onDragEnd,
}: CanvasStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerSize({
          w: entry.contentRect.width,
          h: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canvasSize = fitCanvas(
    containerSize.w,
    containerSize.h,
    aspectRatio,
  );

  // 参考线（相对坐标转像素）
  const guideLines = getGuideLines(selectedMode);

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full items-center justify-center bg-ink-950 p-4"
      onClick={() => onSelect(null)}
    >
      {/* 画布容器：黑色背景 + 细边框 */}
      <div
        className="relative border border-ink-700 bg-ink-900"
        style={{
          width: canvasSize.width || 1,
          height: canvasSize.height || 1,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {canvasSize.width > 0 && canvasSize.height > 0 && (
          <Stage
            width={canvasSize.width}
            height={canvasSize.height}
            onClick={(e) => {
              // 点击空白处取消选中
              if (e.target === e.target.getStage()) {
                onSelect(null);
              }
            }}
          >
            {/* Layer 1: 参考线 */}
            <Layer>
              {guideLines.map((line, idx) => {
                const points = line.points.flatMap((p, i) => {
                  // [x1, y1, x2, y2, ...] - 偶数索引是 x，奇数是 y
                  return i % 2 === 0
                    ? p * canvasSize.width
                    : p * canvasSize.height;
                });
                return (
                  <KonvaLine
                    key={`guide-${idx}`}
                    points={points}
                    stroke="#404040"
                    strokeWidth={1}
                    dash={line.type === "dashed" ? [4, 4] : undefined}
                    listening={false}
                  />
                );
              })}
            </Layer>

            {/* Layer 2: 元素 */}
            <Layer>
              {elements.map((el) => (
                <ElementShape
                  key={el.id}
                  el={el}
                  canvasW={canvasSize.width}
                  canvasH={canvasSize.height}
                  isSelected={selectedId === el.id}
                  onSelect={() => onSelect(el.id)}
                  onDragEnd={(x, y) => onDragEnd(el.id, x, y)}
                />
              ))}
            </Layer>
          </Stage>
        )}

        {/* 画布角标 */}
        <div className="pointer-events-none absolute left-3 top-3">
          <span className="caption text-[0.55rem] text-paper-600">
            {aspectRatio} · {selectedMode}
          </span>
        </div>

        {/* 空状态提示 */}
        {elements.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="caption text-[0.6rem] text-paper-700">
              从左侧添加元素至此处
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
