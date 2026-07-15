import { NavLink, Outlet } from "react-router-dom";
import {
  Brain,
  Frame,
  Camera,
  Sun,
  Palette,
  Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  labelEn: string;
  icon: typeof Brain;
  step: number;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "导演大脑", labelEn: "Director Brain", icon: Brain, step: 1 },
  { to: "/composition", label: "构图", labelEn: "Composition", icon: Frame, step: 2 },
  { to: "/camera", label: "摄影", labelEn: "Camera", icon: Camera, step: 3 },
  { to: "/lighting", label: "灯光", labelEn: "Lighting", icon: Sun, step: 4 },
  { to: "/color", label: "色彩", labelEn: "Color", icon: Palette, step: 5 },
  { to: "/export", label: "导出", labelEn: "Export", icon: Share2, step: 6 },
];

export default function AppLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-ink-950 text-paper-50">
      {/* 侧边栏：xl 以上展开 240px，以下收起为 64px 图标模式 */}
      <aside className="flex w-16 shrink-0 flex-col border-r border-ink-700 bg-ink-900 transition-[width] duration-300 ease-cinema xl:w-60">
        {/* Logo */}
        <div className="flex h-20 flex-col justify-center border-b border-ink-700 px-4 xl:px-6">
          <h1 className="font-display text-center text-2xl font-semibold leading-none tracking-tight xl:text-left">
            CineMind
          </h1>
          <span className="caption mt-1.5 hidden text-[0.625rem] xl:block">
            Professional Creative Workspace
          </span>
        </div>

        {/* 导航 */}
        <nav className="flex flex-1 flex-col gap-1 p-2 xl:p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                title={`${item.label} · ${item.labelEn}`}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center justify-center gap-3 px-2 py-3 transition-colors duration-300 ease-cinema xl:justify-start xl:px-3",
                    isActive
                      ? "bg-paper-50 text-ink-950"
                      : "text-paper-300 hover:bg-ink-800 hover:text-paper-50",
                  )
                }
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center text-xs font-mono",
                  )}
                >
                  {String(item.step).padStart(2, "0")}
                </span>
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  className="shrink-0 xl:hidden"
                />
                <span className="hidden flex-col leading-tight xl:flex">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="caption text-[0.55rem] opacity-60">
                    {item.labelEn}
                  </span>
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* 底部状态 */}
        <div className="border-t border-ink-700 p-4">
          <p className="caption hidden text-[0.55rem] leading-relaxed xl:block">
            人负责思想创作
            <br />
            Director Brain 负责专业表达
            <br />
            生成模型负责最终渲染
          </p>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
