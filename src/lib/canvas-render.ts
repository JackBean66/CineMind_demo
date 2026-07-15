// Canvas 共享渲染逻辑：Camera / Lighting / Color 三个工作台复用
// 输入 Composition 元素 + Camera 参数 + Lighting + Color，输出黑白预览图
import type {
  AspectRatio,
  CameraState,
  ColorState,
  CompositionElement,
  DepthOfField,
  FocalLength,
  LightingState,
} from "@/types/schema";

export interface RenderOptions {
  elements: CompositionElement[];
  aspectRatio: AspectRatio;
  camera: CameraState;
  lighting?: LightingState;
  color?: ColorState;
  // 是否启用彩色（Color 工作台开启，其余保持黑白）
  enableColor?: boolean;
}

// 焦段 → 视野缩放系数（24mm 拉远元素变小，135mm 拉近元素变大）
const FOCAL_SCALE: Record<FocalLength, number> = {
  24: 0.6,
  35: 0.8,
  50: 1.0,
  85: 1.4,
  135: 2.0,
};

// 景深 → 模糊半径
const DOF_BLUR: Record<DepthOfField, number> = {
  shallow: 10,
  medium: 5,
  deep: 0,
};

// 景深 → 清晰半径（占画布短边比例）
const DOF_FOCUS_RATIO: Record<DepthOfField, number> = {
  shallow: 0.15,
  medium: 0.3,
  deep: 1,
};

// 颗粒度（ISO 越高噪点越多）
function isoToGrain(iso: number): number {
  if (iso <= 200) return 0;
  if (iso <= 800) return 0.15;
  if (iso <= 1600) return 0.3;
  return 0.5;
}

// 胶片 → 颗粒强度
function filmToGrain(film: string): number {
  if (film.includes("HP5") || film.includes("5219")) return 0.4;
  if (film.includes("Vision3")) return 0.2;
  if (film.includes("Eterna")) return 0.1;
  return 0.15;
}

// 滤镜 → 对比度调整
function filterToContrast(filter: string): number {
  if (filter.includes("Polarizer")) return 1.2;
  if (filter.includes("Pro Mist")) return 0.85;
  if (filter.includes("ND")) return 0.95;
  return 1.0;
}

// 色彩风格 → CSS 滤镜字符串（仅 Color 工作台启用）
function styleToHueFilter(style: string, saturation: number, contrast: number): string {
  const sat = saturation / 100;
  const con = 0.7 + (contrast / 100) * 0.8;
  // 根据风格名应用色相
  let hue = 0;
  if (style.includes("蓝") || style.includes("冷")) hue = 200;
  else if (style.includes("暖") || style.includes("黄") || style.includes("橙")) hue = 30;
  else if (style.includes("赛博")) hue = 280;
  else if (style.includes("复古") || style.includes("胶片")) hue = 25;
  else if (style.includes("青橙")) hue = 180;
  else if (style.includes("黑白")) return `grayscale(1) contrast(${con})`;
  return `hue-rotate(${hue}deg) saturate(${sat}) contrast(${con})`;
}

// 在画布上绘制元素（按类型）
function drawElement(
  ctx: CanvasRenderingContext2D,
  el: CompositionElement,
  cx: number,
  cy: number,
  baseSize: number,
  fill: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  const size = baseSize * el.size * 2;

  switch (el.type) {
    case "person":
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "building":
      ctx.fillRect(-size * 0.45, -size / 2, size * 0.9, size);
      break;
    case "tree":
      ctx.beginPath();
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 2);
      ctx.lineTo(-size / 2, size / 2);
      ctx.closePath();
      ctx.fill();
      break;
    case "sun":
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      break;
    case "rock":
      ctx.beginPath();
      ctx.moveTo(-size / 2, size / 3);
      ctx.lineTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 3);
      ctx.closePath();
      ctx.fill();
      break;
    case "door":
      ctx.fillRect(-size * 0.2, -size / 2, size * 0.4, size);
      break;
  }
  ctx.restore();
}

// 添加颗粒噪点
function applyGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
) {
  if (intensity <= 0) return;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const amount = intensity * 60;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * amount;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imageData, 0, 0);
}

// 主渲染入口
export function renderCameraPreview(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: RenderOptions,
) {
  const { elements, camera, lighting, color, enableColor } = opts;

  // 1. 清空 + 黑色背景
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, width, height);

  // 2. 计算光照强度（受光位影响）
  const lights = lighting?.enabledLights ?? ["front"];
  // 主光强度 0-1
  const ambientLight = 0.3;
  const keyLightIntensity = lights.includes("front") ? 0.7 : 0;
  const backLightIntensity = lights.includes("back") ? 0.6 : 0;
  const sideLightIntensity = lights.includes("side") ? 0.5 : 0;
  const rimLightIntensity = lights.includes("rim") ? 0.4 : 0;
  const totalLight =
    ambientLight +
    keyLightIntensity +
    backLightIntensity +
    sideLightIntensity +
    rimLightIntensity;
  // 亮度映射 0.4-1.0
  const brightness = Math.min(1, 0.4 + totalLight * 0.3);

  // 3. 焦段缩放
  const focalScale = FOCAL_SCALE[camera.focalLength] ?? 1;
  // 4. 景深
  const blurRadius = DOF_BLUR[camera.depthOfField];
  const focusRadius = DOF_FOCUS_RATIO[camera.depthOfField] * Math.min(width, height);

  // 5. 渲染元素（按焦段缩放）
  const centerX = width / 2;
  const centerY = height / 2;
  const baseSize = Math.min(width, height);

  elements.forEach((el) => {
    const cx = centerX + (el.x - 0.5) * width * focalScale;
    const cy = centerY + (el.y - 0.5) * height * focalScale;

    // 景深模糊：根据距中心距离判断是否清晰
    const distFromCenter = Math.hypot(cx - centerX, cy - centerY);
    const inFocus = distFromCenter < focusRadius;

    // 光照影响：背光元素更亮（逆光勾边），侧光元素半亮
    let elementBrightness = brightness;
    if (backLightIntensity > 0 && distFromCenter > focusRadius * 0.8) {
      elementBrightness = Math.min(1, elementBrightness + 0.2);
    }

    // 颜色：默认黑白（白元素 + 黑背景），Color 工作台启用时应用色相
    const fill = enableColor
      ? `hsla(0, 0%, ${elementBrightness * 95}%, 1)`
      : `rgb(${Math.floor(elementBrightness * 240)}, ${Math.floor(
          elementBrightness * 240,
        )}, ${Math.floor(elementBrightness * 240)})`;

    if (inFocus || blurRadius === 0) {
      ctx.filter = "none";
      drawElement(ctx, el, cx, cy, baseSize, fill);
    } else {
      // 模糊层
      ctx.filter = `blur(${blurRadius}px)`;
      drawElement(ctx, el, cx, cy, baseSize, fill);
      ctx.filter = "none";
    }

    // 轮廓光：在元素外缘绘制亮线
    if (rimLightIntensity > 0) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 1;
      ctx.save();
      ctx.translate(cx, cy);
      const size = baseSize * el.size * 2;
      ctx.beginPath();
      switch (el.type) {
        case "person":
          ctx.arc(0, 0, size / 2 + 2, 0, Math.PI * 2);
          break;
        case "building":
          ctx.strokeRect(-size * 0.45 - 2, -size / 2 - 2, size * 0.9 + 4, size + 4);
          break;
        case "tree":
        case "rock":
          ctx.beginPath();
          ctx.moveTo(0, -size / 2 - 2);
          ctx.lineTo(size / 2 + 2, size / 2 + 2);
          ctx.lineTo(-size / 2 - 2, size / 2 + 2);
          ctx.closePath();
          break;
      }
      ctx.stroke();
      ctx.restore();
    }
  });

  // 6. Color 工作台：应用色彩风格滤镜（CSS filter 在 canvas 上）
  if (enableColor && color) {
    const filter = styleToHueFilter(
      color.selectedStyle,
      color.saturation,
      color.contrast,
    );
    // 通过再次绘制 + globalCompositeOperation 实现色调
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.filter = filter;
    ctx.fillStyle = `hsla(0, 0%, 50%, 0.3)`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    ctx.filter = "none";
  }

  // 7. 滤镜：对比度调整
  const contrastAdj = filterToContrast(camera.filter);
  if (contrastAdj !== 1) {
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    const c = Math.floor((contrastAdj - 1) * 128);
    ctx.fillStyle = `rgba(${128 + c}, ${128 + c}, ${128 + c}, 0.4)`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 8. 颗粒：ISO + 胶片叠加
  const grainIntensity = Math.max(
    isoToGrain(camera.iso),
    filmToGrain(camera.film),
  );
  if (grainIntensity > 0) {
    applyGrain(ctx, width, height, grainIntensity);
  }
}

// 计算 Canvas 像素尺寸（根据 aspectRatio 适配容器）
export function fitCanvasSize(
  containerW: number,
  containerH: number,
  ratio: AspectRatio,
): { width: number; height: number } {
  const [w, h] = ratio.split(":").map(Number);
  const ratioVal = w / h;
  let width = Math.min(containerW, 1000);
  let height = width / ratioVal;
  if (height > containerH) {
    height = containerH;
    width = height * ratioVal;
  }
  const padding = 32;
  return {
    width: Math.max(200, width - padding),
    height: Math.max(150, height - padding),
  };
}
