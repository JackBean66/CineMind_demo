import { create } from "zustand";
import type {
  AspectRatio,
  CameraBrand,
  CameraState,
  ColorState,
  CompositionAnalysis,
  CompositionElement,
  CompositionMode,
  CompositionState,
  DepthOfField,
  DirectorBrainResult,
  DirectorBrainState,
  ExportData,
  FocalLength,
  LightPosition,
  LightingState,
  LensBrand,
  StoryPreset,
} from "@/types/schema";

// ===== 预设故事示例（首屏展示）=====
export const STORY_PRESETS: StoryPreset[] = [
  {
    id: "lawyer-vs-cook",
    title: "雨夜对峙",
    story: "一个律师与一个制毒犯在雨夜对峙。律师握着把柄，制毒犯走投无路，雨声盖过对话。",
  },
  {
    id: "lone-hero",
    title: "孤独英雄",
    story: "一个退隐的枪手独自行走在荒原上，夕阳把他的影子拉得很长，远处是小镇的灯火。",
  },
  {
    id: "dreamer",
    title: "梦中人",
    story: "一个女人在梦境与现实之间游走，她分不清哪一个是真实的自己，镜子里的影像开始独立行动。",
  },
  {
    id: "night-return",
    title: "都市夜归人",
    story: "凌晨三点，一个加班族独自走在空荡的地铁站，灯光忽明忽暗，身后似乎有脚步声。",
  },
];

// ===== 初始状态 =====
const initialDirectorBrain: DirectorBrainState = {
  input: "",
  status: "idle",
  rawStream: "",
  result: null,
  error: null,
  isDirty: false,
};

const initialComposition: CompositionState = {
  aspectRatio: "16:9",
  elements: [],
  selectedMode: "rule-of-thirds",
  currentAnalysis: null,
};

const initialCamera: CameraState = {
  cameraBrand: "ARRI",
  lensBrand: "Cooke",
  focalLength: 50,
  depthOfField: "medium",
  shutter: "1/50",
  iso: 800,
  filter: "无",
  film: "Kodak Vision3",
};

const initialLighting: LightingState = {
  enabledLights: ["front"],
};

const initialColor: ColorState = {
  recommendedStyles: [],
  selectedStyle: "",
  saturation: 50,
  contrast: 50,
  grain: 20,
};

const initialExport: ExportData = {
  planMarkdown: "",
  promptZh: "",
  promptEn: "",
  jimengImageUrl: null,
  jimengStatus: "idle",
  jimengError: null,
};

interface CreativeStore {
  // ===== 状态 =====
  directorBrain: DirectorBrainState;
  composition: CompositionState;
  camera: CameraState;
  lighting: LightingState;
  color: ColorState;
  exportData: ExportData;

  // ===== Director Brain actions =====
  setBrainInput: (input: string) => void;
  resetBrainToIdle: () => void;
  startBrainThinking: () => void;
  appendBrainStream: (chunk: string) => void;
  setBrainResult: (result: DirectorBrainResult) => void;
  setBrainError: (error: string) => void;
  resetBrainStream: () => void;
  patchStoryField: <K extends keyof DirectorBrainResult["storyUnderstanding"]>(
    key: K,
    value: DirectorBrainResult["storyUnderstanding"][K],
  ) => void;
  patchExpression: (expressions: string[]) => void;
  markBrainDirty: () => void;
  clearBrainDirty: () => void;

  // ===== Composition actions =====
  setAspectRatio: (ratio: AspectRatio) => void;
  setElements: (elements: CompositionElement[]) => void;
  addElement: (element: CompositionElement) => void;
  removeElement: (id: string) => void;
  updateElement: (id: string, patch: Partial<CompositionElement>) => void;
  setSelectedMode: (mode: CompositionMode) => void;
  setCompositionAnalysis: (analysis: CompositionAnalysis | null) => void;

  // ===== Camera actions =====
  setCameraBrand: (brand: CameraBrand) => void;
  setLensBrand: (brand: LensBrand) => void;
  setFocalLength: (focal: FocalLength) => void;
  setDepthOfField: (dof: DepthOfField) => void;
  setShutter: (shutter: string) => void;
  setIso: (iso: number) => void;
  setFilter: (filter: string) => void;
  setFilm: (film: string) => void;

  // ===== Lighting actions =====
  toggleLight: (light: LightPosition) => void;

  // ===== Color actions =====
  setRecommendedStyles: (styles: string[]) => void;
  setSelectedStyle: (style: string) => void;
  setSaturation: (v: number) => void;
  setContrast: (v: number) => void;
  setGrain: (v: number) => void;

  // ===== Export actions =====
  setExportData: (patch: Partial<ExportData>) => void;
}

export const useCreativeStore = create<CreativeStore>((set) => ({
  directorBrain: initialDirectorBrain,
  composition: initialComposition,
  camera: initialCamera,
  lighting: initialLighting,
  color: initialColor,
  exportData: initialExport,

  // ===== Director Brain =====
  setBrainInput: (input) =>
    set((s) => ({ directorBrain: { ...s.directorBrain, input } })),
  resetBrainToIdle: () =>
    set(() => ({
      directorBrain: { ...initialDirectorBrain },
    })),
  startBrainThinking: () =>
    set((s) => ({
      directorBrain: {
        ...s.directorBrain,
        status: "thinking",
        rawStream: "",
        result: null,
        error: null,
        isDirty: false,
      },
    })),
  appendBrainStream: (chunk) =>
    set((s) => ({
      directorBrain: {
        ...s.directorBrain,
        rawStream: s.directorBrain.rawStream + chunk,
      },
    })),
  setBrainResult: (result) =>
    set((s) => ({
      directorBrain: {
        ...s.directorBrain,
        status: "done",
        result,
        error: null,
      },
    })),
  setBrainError: (error) =>
    set((s) => ({
      directorBrain: { ...s.directorBrain, status: "error", error },
    })),
  resetBrainStream: () =>
    set((s) => ({ directorBrain: { ...s.directorBrain, rawStream: "" } })),
  patchStoryField: (key, value) =>
    set((s) => {
      if (!s.directorBrain.result) return s;
      return {
        directorBrain: {
          ...s.directorBrain,
          result: {
            ...s.directorBrain.result,
            storyUnderstanding: {
              ...s.directorBrain.result.storyUnderstanding,
              [key]: value,
            },
          },
          isDirty: true,
        },
      };
    }),
  patchExpression: (expressions) =>
    set((s) => {
      if (!s.directorBrain.result) return s;
      return {
        directorBrain: {
          ...s.directorBrain,
          result: {
            ...s.directorBrain.result,
            creativeIntent: { expressions },
          },
          isDirty: true,
        },
      };
    }),
  markBrainDirty: () =>
    set((s) => ({ directorBrain: { ...s.directorBrain, isDirty: true } })),
  clearBrainDirty: () =>
    set((s) => ({ directorBrain: { ...s.directorBrain, isDirty: false } })),

  // ===== Composition =====
  setAspectRatio: (ratio) =>
    set((s) => ({ composition: { ...s.composition, aspectRatio: ratio } })),
  setElements: (elements) =>
    set((s) => ({ composition: { ...s.composition, elements } })),
  addElement: (element) =>
    set((s) => ({
      composition: {
        ...s.composition,
        elements: [...s.composition.elements, element],
      },
    })),
  removeElement: (id) =>
    set((s) => ({
      composition: {
        ...s.composition,
        elements: s.composition.elements.filter((e) => e.id !== id),
      },
    })),
  updateElement: (id, patch) =>
    set((s) => ({
      composition: {
        ...s.composition,
        elements: s.composition.elements.map((e) =>
          e.id === id ? { ...e, ...patch } : e,
        ),
      },
    })),
  setSelectedMode: (mode) =>
    set((s) => ({ composition: { ...s.composition, selectedMode: mode } })),
  setCompositionAnalysis: (analysis) =>
    set((s) => ({
      composition: { ...s.composition, currentAnalysis: analysis },
    })),

  // ===== Camera =====
  setCameraBrand: (brand) =>
    set((s) => ({ camera: { ...s.camera, cameraBrand: brand } })),
  setLensBrand: (brand) =>
    set((s) => ({ camera: { ...s.camera, lensBrand: brand } })),
  setFocalLength: (focal) =>
    set((s) => ({ camera: { ...s.camera, focalLength: focal } })),
  setDepthOfField: (dof) =>
    set((s) => ({ camera: { ...s.camera, depthOfField: dof } })),
  setShutter: (shutter) =>
    set((s) => ({ camera: { ...s.camera, shutter } })),
  setIso: (iso) => set((s) => ({ camera: { ...s.camera, iso } })),
  setFilter: (filter) => set((s) => ({ camera: { ...s.camera, filter } })),
  setFilm: (film) => set((s) => ({ camera: { ...s.camera, film } })),

  // ===== Lighting =====
  toggleLight: (light) =>
    set((s) => {
      const enabled = s.lighting.enabledLights;
      const next = enabled.includes(light)
        ? enabled.filter((l) => l !== light)
        : [...enabled, light];
      return { lighting: { enabledLights: next } };
    }),

  // ===== Color =====
  setRecommendedStyles: (styles) =>
    set((s) => ({ color: { ...s.color, recommendedStyles: styles } })),
  setSelectedStyle: (style) =>
    set((s) => ({ color: { ...s.color, selectedStyle: style } })),
  setSaturation: (v) =>
    set((s) => ({ color: { ...s.color, saturation: v } })),
  setContrast: (v) => set((s) => ({ color: { ...s.color, contrast: v } })),
  setGrain: (v) => set((s) => ({ color: { ...s.color, grain: v } })),

  // ===== Export =====
  setExportData: (patch) =>
    set((s) => ({ exportData: { ...s.exportData, ...patch } })),
}));
