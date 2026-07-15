# CineMind 技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 React + Vite + TS + Tailwind"
        "UI 组件层" --> "Zustand 全局创作上下文"
    end
    subgraph "AI 推理层"
        "Director Brain" --> "DeepSeek API<br/>deepseek-chat + stream"
        "ExplainPopover" --> "DeepSeek API<br/>防抖 800ms"
    end
    subgraph "生成层"
        "Export 模块" --> "火山引擎即梦 API<br/>doubao-seedream-5-0"
    end
    "Zustand 全局创作上下文" --> "Director Brain"
    "Zustand 全局创作上下文" --> "5 个工作台"
    "5 个工作台" --> "Export 模块"
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript + Vite
- **样式方案**：Tailwind CSS + CSS 变量（黑白设计 token）
- **状态管理**：Zustand（多工作台共享创作上下文）
- **路由**：React Router
- **画布交互**：Konva.js（构图工作台拖拽）+ 原生 Canvas（Camera/Lighting/Color 预览渲染）
- **AI 推理**：DeepSeek API（deepseek-chat，stream=true，response_format=json_object）
- **图像生成**：火山引擎方舟 API（doubao-seedream-5-0-260128）
- **流式 JSON 解析**：partial-json 增量解析库
- **初始化工具**：vite-init（npm create vite@latest）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | Director Brain 首页（故事输入 + 分析结果） |
| `/composition` | 构图工作台 |
| `/camera` | 摄影工作台 |
| `/lighting` | 灯光工作台 |
| `/color` | 色彩工作台 |
| `/export` | 导出页 + 即梦生图 |

## 4. API 定义

### 4.1 DeepSeek API（Director Brain + Explain）

```typescript
// 端点
POST https://api.deepseek.com/v1/chat/completions
Authorization: Bearer ${VITE_DEEPSEEK_API_KEY}

// 请求体
{
  "model": "deepseek-chat",
  "stream": true,
  "response_format": { "type": "json_object" },
  "messages": [
    { "role": "system", "content": "你是 CineMind 的专业创作推理引擎..." },
    { "role": "user", "content": "<用户故事输入>" }
  ]
}

// 响应（流式 JSON）
{
  "storyUnderstanding": {
    "genre": "犯罪",
    "theme": "正义与欲望",
    "relationship": "对立",
    "emotion": "压迫",
    "pacing": "慢节奏"
  },
  "creativeIntent": {
    "expressions": ["压抑", "孤独", "危险", "悬念"]
  },
  "directorAnalysis": {
    "recommendations": [
      { "technique": "低机位", "reason": "增强人物压迫感" }
    ]
  }
}
```

### 4.2 火山引擎即梦 API（Export 生图）

```typescript
// 端点
POST https://ark.cn-beijing.volces.com/api/v3/images/generations
Authorization: Bearer ${VITE_ARK_API_KEY}

// 请求体
{
  "model": "doubao-seedream-5-0-260128",
  "prompt": "<Brain 生成的中英双语 Prompt>",
  "size": "2560x1440"  // 根据 Export 页画布比例动态选择
}

// 响应
{
  "data": [
    { "url": "https://...生成图片URL，仅 24h 有效" }
  ]
}
```

## 5. 数据模型

### 5.1 全局创作上下文（Zustand Store）

```typescript
interface CreativeContext {
  // Director Brain
  directorBrain: {
    input: string;
    status: 'idle' | 'thinking' | 'done' | 'error';
    rawStream: string;
    result: {
      storyUnderstanding: {
        genre: string;
        theme: string;
        relationship: string;
        emotion: string;
        pacing: string;
      };
      creativeIntent: {
        expressions: string[];
      };
      directorAnalysis: {
        recommendations: Array<{
          technique: string;
          reason: string;
        }>;
      };
    };
    isDirty: boolean;
  };

  // Composition
  composition: {
    aspectRatio: '16:9' | '4:3' | '1:1' | '9:16';
    elements: Array<{
      id: string;
      type: 'person' | 'building' | 'tree' | 'sun';
      x: number;
      y: number;
    }>;
    selectedMode: CompositionMode;
    currentAnalysis: {
      detectedType: string;
      expression: string;
    };
  };

  // Camera
  camera: {
    cameraBrand: 'ARRI' | 'Sony' | 'RED' | 'Blackmagic';
    lensBrand: 'Cooke' | 'Zeiss' | 'Leica' | 'Canon';
    focalLength: 24 | 35 | 50 | 85 | 135;
    depthOfField: 'shallow' | 'medium' | 'deep';
    shutter: string;
    iso: number;
    filter: string;
    film: string;
  };

  // Lighting
  lighting: {
    enabledLights: Array<'front' | 'back' | 'side' | 'rim'>;
  };

  // Color
  color: {
    recommendedStyles: string[];
    selectedStyle: string;
    saturation: number;   // 0-100
    contrast: number;     // 0-100
    grain: number;        // 0-100
  };

  // Export
  exportData: {
    planMarkdown: string;
    promptZh: string;
    promptEn: string;
    jimengImageUrl: string | null;
  };
}

type CompositionMode =
  | 'center' | 'rule-of-thirds' | 'golden-ratio'
  | 'negative-space' | 'frame' | 'leading-lines'
  | 'symmetry' | 'diagonal' | 'visual-weight';
```

### 5.2 模块间数据流

```
Director Brain → composition/camera/lighting/color（读取 result 决定默认推荐）
Composition → Export（构图方案）
Camera → Lighting/Color（预览图继承）
Lighting → Color（预览图继承）
所有工作台 → Export（汇总生成完整方案）
Export → 即梦 API（生成最终画面）
```

## 6. 文件结构

```
src/
  components/
    common/              # Button/Card/Slider/Popover 通用组件
    director-brain/      # DirectorBrainPage / StoryInput / 三张卡片
    composition/         # CompositionWorkspacePage / CanvasStage / ElementPalette
    camera/              # CameraWorkspacePage / CameraControls / CameraPreview
    lighting/            # LightingWorkspacePage / LightButtons / LightingCanvas
    color/               # ColorWorkspacePage / StylePresetPanel / ColorSliders
    export/              # ExportPage / CreativePlanViewer / JimengResult
    explain/             # ExplainPopover（Creative Explain 贯穿组件）
  store/
    useCreativeStore.ts  # Zustand 全局创作上下文
  lib/
    deepseek.ts          # DeepSeek API 封装（流式 + JSON 模式）
    jimeng.ts            # 即梦 API 封装
    canvas-render.ts     # Canvas 渲染工具（焦段/景深/光位/色彩）
    composition-detect.ts # 构图几何识别（纯前端算法）
  types/
    schema.ts            # 创作方案 TS 类型定义
  styles/
    tokens.css           # 黑白设计 token（CSS 变量）
```

## 7. 开发顺序（依赖关系驱动）

1. **基础脚手架**：Vite + React + TS + Tailwind 初始化 + 设计 token + Zustand store + 路由布局 + DeepSeek 封装
2. **Director Brain**：核心模块，所有工作台依赖
3. **Composition Workspace**：差异化模块
4. **Camera Workspace**：参数 + 黑白预览
5. **Lighting Workspace**：依赖 Camera 预览
6. **Color Workspace**：依赖 Camera + Lighting 预览
7. **Export + 即梦 API**：依赖前面所有状态
