/*
 * ReadingProgress — 顶部阅读进度条
 * 随页面滚动显示阅读进度，深靛蓝色细线
 * 桌面端：在侧边栏右侧；移动端：全宽顶部
 */
import { useState, useEffect } from "react";

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setProgress(Math.min(100, pct));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-0.5"
      style={{ background: "rgba(30,58,95,0.08)" }}
    >
      <div
        className="h-full transition-all duration-100"
        style={{
          width: `${progress}%`,
          background: "linear-gradient(to right, oklch(0.28 0.08 255), #c17d11)",
        }}
      />
    </div>
  );
}
