// 通用黑白预览 Canvas：Camera/Lighting/Color 工作台复用
// Camera 工作台仅传 camera；Lighting 传 camera + lighting；Color 传 camera + lighting + color + enableColor
import { useEffect, useRef } from "react";
import type {
  AspectRatio,
  CameraState,
  ColorState,
  CompositionElement,
  LightingState,
} from "@/types/schema";
import {
  renderCameraPreview,
  fitCanvasSize,
} from "@/lib/canvas-render";

interface CameraPreviewProps {
  elements: CompositionElement[];
  aspectRatio: AspectRatio;
  camera: CameraState;
  lighting?: LightingState;
  color?: ColorState;
  enableColor?: boolean;
  // 角标显示模式
  label?: string;
}

export default function CameraPreview({
  elements,
  aspectRatio,
  camera,
  lighting,
  color,
  enableColor = false,
  label,
}: CameraPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef({ w: 0, h: 0 });

  // 监听容器尺寸
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        sizeRef.current = {
          w: entry.contentRect.width,
          h: entry.contentRect.height,
        };
        // 触发重渲染
        forceRender();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 参数/元素变化时重绘
  useEffect(() => {
    forceRender();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elements, aspectRatio, camera, lighting, color, enableColor]);

  const forceRender = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;

    const size = fitCanvasSize(w, h, aspectRatio);

    // 高 DPI 适配
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.width * dpr;
    canvas.height = size.height * dpr;
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    renderCameraPreview(ctx, size.width, size.height, {
      elements,
      aspectRatio,
      camera,
      lighting,
      color,
      enableColor,
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full items-center justify-center bg-ink-950 p-4"
    >
      <div className="relative border border-ink-700 bg-ink-900">
        <canvas ref={canvasRef} className="block" />

        {/* 角标 */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
          <span className="caption text-[0.55rem] text-paper-600">
            {label ?? `${aspectRatio} · ${camera.focalLength}mm · ${camera.cameraBrand}`}
          </span>
        </div>

        {/* 焦段指示器 */}
        <div className="pointer-events-none absolute right-3 top-3">
          <span className="caption font-mono text-[0.55rem] text-paper-600">
            f{camera.focalLength} · DOF:{camera.depthOfField}
            {lighting && ` · Lights:${lighting.enabledLights.length}`}
          </span>
        </div>

        {/* 空状态 */}
        {elements.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="caption text-[0.6rem] text-paper-700">
              请先在构图工作台添加元素
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
