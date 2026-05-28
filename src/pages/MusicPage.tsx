import { ModeSelector } from "@/components/music/ModeSelector";
import { TextToSongPanel } from "@/components/music/TextToSongPanel";
import { InstrumentalPanel } from "@/components/music/InstrumentalPanel";
import { QuickCoverPanel } from "@/components/music/QuickCoverPanel";
import { AdvancedCoverPanel } from "@/components/music/AdvancedCoverPanel";
import { ResultCard } from "@/components/shared/ResultCard";
import { useMusicStore } from "@/store/musicStore";

export function MusicPage() {
  const { activeMode, resultHistory } = useMusicStore();

  return (
    <div className="flex h-full">
      {/* Left: Work area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto p-5 gap-4">
        <ModeSelector />

        <div className="flex-1">
          {activeMode === "text-to-song" && <TextToSongPanel />}
          {activeMode === "instrumental" && <InstrumentalPanel />}
          {activeMode === "quick-cover" && <QuickCoverPanel />}
          {activeMode === "advanced-cover" && <AdvancedCoverPanel />}
        </div>
      </div>

      {/* Right: Result panel */}
      <div className="w-80 flex-shrink-0 border-l border-border flex flex-col overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">生成结果</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {resultHistory.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm text-muted-foreground text-center">
                暂无结果<br />
                <span className="text-xs">生成完成后音频将显示在这里</span>
              </p>
            </div>
          ) : (
            resultHistory.map((r) => (
              <ResultCard key={r.id} result={r} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
