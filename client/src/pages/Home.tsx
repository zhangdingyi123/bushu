/*
 * AIP 分子医学病例分析 — 主页面
 * 设计哲学：精准医学 × 极简主义科学可视化
 * 桌面端：左侧固定侧边导航 + 右侧主内容区
 * 移动端：全宽内容区 + 底部 Tab 导航 + 汉堡菜单抽屉 + 返回顶部
 */

import { useState, useEffect } from "react";
import SideNav from "@/components/SideNav";
import HeroHeader from "@/components/HeroHeader";
import CaseIntro from "@/components/sections/CaseIntro";
import PathwaySection from "@/components/sections/PathwaySection";
import FunctionSection from "@/components/sections/FunctionSection";
import DiagnosisSection from "@/components/sections/DiagnosisSection";
import FrontierSection from "@/components/sections/FrontierSection";
import MobileDrawer from "@/components/MobileDrawer";
import BackToTop from "@/components/BackToTop";
import ReadingProgress from "@/components/ReadingProgress";
import { navSections } from "@/lib/aipData";

// 使用 IntersectionObserver 追踪当前可见章节
function useActiveSection() {
  const [activeSection, setActiveSection] = useState("case-intro");

  useEffect(() => {
    const sectionIds = navSections.map((s) => s.id);
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return activeSection;
}

export default function Home() {
  const activeSection = useActiveSection();

  return (
    <div className="min-h-screen bg-background flex">
      {/* 顶部阅读进度条 */}
      <ReadingProgress />

      {/* 左侧固定导航（桌面端） */}
      <SideNav />

      {/* 移动端汉堡菜单 + 抽屉导航 */}
      <MobileDrawer activeSection={activeSection} />

      {/* 返回顶部悬浮按钮 */}
      <BackToTop />

      {/* 主内容区 */}
      <main className="flex-1 min-h-screen overflow-y-auto">
        {/* 桌面端 md+ 才有左边距 */}
        <style>{`
          @media (min-width: 768px) {
            #main-content { margin-left: 224px; }
          }
        `}</style>
        <div
          id="main-content"
          className="max-w-4xl mx-auto px-4 md:px-8 py-5 md:py-8"
          style={{
            /* 移动端底部留出 Tab 栏高度 + 安全区 */
            paddingBottom: "calc(80px + env(safe-area-inset-bottom, 0px))",
            /* 顶部留出进度条高度 */
            paddingTop: "calc(1.25rem + 2px)",
          }}
        >
          <HeroHeader />
          <CaseIntro />
          <PathwaySection />
          <FunctionSection />
          <DiagnosisSection />
          <FrontierSection />

          <footer className="mt-8 pt-6 border-t border-border text-center text-xs text-muted-foreground">
            <p className="mb-1">急性间歇性卟啉病（AIP）分子医学病例分析</p>
            <p>结构 · 功能 · 失衡 · 干预 框架 · 分子医学课程作业</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
