// Camera 参数元数据：8 类参数的可选项 + 简短解释
import type { CameraControlOption } from "@/components/camera/CameraControl";

export interface CameraParamMeta {
  key:
    | "cameraBrand"
    | "lensBrand"
    | "focalLength"
    | "depthOfField"
    | "shutter"
    | "iso"
    | "filter"
    | "film";
  label: string;
  labelEn: string;
  options: CameraControlOption[];
  unit?: string;
}

export const CAMERA_PARAMS: CameraParamMeta[] = [
  {
    key: "cameraBrand",
    label: "机身",
    labelEn: "Camera Body",
    options: [
      { value: "ARRI", label: "ARRI" },
      { value: "Sony", label: "Sony" },
      { value: "RED", label: "RED" },
      { value: "Blackmagic", label: "BMD" },
    ],
  },
  {
    key: "lensBrand",
    label: "镜头",
    labelEn: "Lens",
    options: [
      { value: "Cooke", label: "Cooke" },
      { value: "Zeiss", label: "Zeiss" },
      { value: "Leica", label: "Leica" },
      { value: "Canon", label: "Canon" },
    ],
  },
  {
    key: "focalLength",
    label: "焦段",
    labelEn: "Focal Length",
    unit: "mm",
    options: [
      { value: 24, label: "24" },
      { value: 35, label: "35" },
      { value: 50, label: "50" },
      { value: 85, label: "85" },
      { value: 135, label: "135" },
    ],
  },
  {
    key: "depthOfField",
    label: "景深",
    labelEn: "Depth of Field",
    options: [
      { value: "shallow", label: "浅" },
      { value: "medium", label: "中" },
      { value: "deep", label: "深" },
    ],
  },
  {
    key: "shutter",
    label: "快门",
    labelEn: "Shutter",
    options: [
      { value: "1/30", label: "1/30" },
      { value: "1/50", label: "1/50" },
      { value: "1/100", label: "1/100" },
      { value: "1/200", label: "1/200" },
      { value: "1/400", label: "1/400" },
      { value: "1/800", label: "1/800" },
    ],
  },
  {
    key: "iso",
    label: "ISO",
    labelEn: "ISO",
    options: [
      { value: 100, label: "100" },
      { value: 200, label: "200" },
      { value: 400, label: "400" },
      { value: 800, label: "800" },
      { value: 1600, label: "1600" },
      { value: 3200, label: "3200" },
    ],
  },
  {
    key: "filter",
    label: "滤镜",
    labelEn: "Filter",
    options: [
      { value: "无", label: "无" },
      { value: "Black Pro Mist 1/2", label: "Pro Mist" },
      { value: "ND 0.6", label: "ND 0.6" },
      { value: "Polarizer", label: "Polarizer" },
      { value: "Haze", label: "Haze" },
    ],
  },
  {
    key: "film",
    label: "胶片",
    labelEn: "Film",
    options: [
      { value: "Kodak Vision3", label: "Vision3" },
      { value: "Kodak 5219", label: "5219" },
      { value: "Ilford HP5", label: "HP5" },
      { value: "Fuji Eterna", label: "Eterna" },
      { value: "Kodak Portra", label: "Portra" },
    ],
  },
];
