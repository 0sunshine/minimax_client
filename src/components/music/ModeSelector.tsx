import { useMusicStore } from "@/store/musicStore";
import { cn } from "@/lib/utils";
import type { MusicMode } from "@/api/types";
import { FileText, Waves, RefreshCw, Layers } from "lucide-react";

const MODES: { id: MusicMode; icon: React.ElementType; label: string; desc: string }[] = [
  {
    id: "text-to-song",
    icon: FileText,
    label: "文字→歌曲",
    desc: "从描述生成完整歌曲",
  },
  {
    id: "instrumental",
    icon: Waves,
    label: "纯音乐",
    desc: "无人声纯器乐",
  },
  {
    id: "quick-cover",
    icon: RefreshCw,
    label: "一步翻唱",
    desc: "直接翻唱参考音频",
  },
  {
    id: "advanced-cover",
    icon: Layers,
    label: "两步翻唱",
    desc: "提取歌词后精细翻唱",
  },
];

export function ModeSelector() {
  const { activeMode, setActiveMode } = useMusicStore();

  return (
    <div className="flex gap-1 p-1 bg-muted rounded-xl">
      {MODES.map(({ id, icon: Icon, label, desc }) => (
        <button
          key={id}
          onClick={() => setActiveMode(id)}
          title={desc}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
            activeMode === id
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon className="w-4 h-4 flex-shrink-0" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
