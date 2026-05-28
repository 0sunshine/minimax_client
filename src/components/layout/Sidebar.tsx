import { Music, Files, Mic2 } from "lucide-react";
import { useMusicStore } from "@/store/musicStore";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "music" as const, icon: Music, label: "音乐" },
  { id: "files" as const, icon: Files, label: "文件" },
  { id: "voice" as const, icon: Mic2, label: "音色" },
];

export function Sidebar() {
  const { activePage, setActivePage } = useMusicStore();

  return (
    <aside className="w-16 flex-shrink-0 bg-card border-r border-border flex flex-col items-center py-4 gap-1">
      {NAV_ITEMS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => setActivePage(id)}
          className={cn(
            "w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors",
            activePage === id
              ? "bg-primary/20 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
          title={label}
        >
          <Icon className="w-5 h-5" />
          <span className="text-[10px] font-medium">{label}</span>
        </button>
      ))}
    </aside>
  );
}
