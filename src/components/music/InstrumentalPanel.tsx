import { useState } from "react";
import { Wand2, Settings2 } from "lucide-react";
import { PromptInput } from "@/components/shared/PromptInput";
import { AudioSettings } from "@/components/shared/AudioSettings";
import { useGenerateMusic } from "@/hooks/useGenerateMusic";
import { useMusicStore } from "@/store/musicStore";
import { cn } from "@/lib/utils";
import type { AudioSetting, MusicModel } from "@/api/types";

const MODELS: { value: MusicModel; label: string }[] = [
  { value: "music-2.6",      label: "music-2.6" },
  { value: "music-2.6-free", label: "music-2.6-free（仅按量付费 Key）" },
];

export function InstrumentalPanel() {
  const { instrumentalPrompt, setInstrumentalPrompt } = useMusicStore();
  const [model, setModel] = useState<MusicModel>("music-2.6");
  const [audioSetting, setAudioSetting] = useState<AudioSetting>({});
  const [showSettings, setShowSettings] = useState(false);
  const mutation = useGenerateMusic();

  const handleGenerate = () => {
    mutation.mutate({
      model,
      prompt: instrumentalPrompt || undefined,
      is_instrumental: true,
      audio_setting: Object.keys(audioSetting).length > 0 ? audioSetting : undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <PromptInput
        label="风格描述（可选）"
        value={instrumentalPrompt}
        onChange={setInstrumentalPrompt}
        placeholder="描述音乐风格、情绪、乐器…例如：轻快的爵士钢琴，适合咖啡馆"
      />

      <div className="flex items-center gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">模型</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as MusicModel)}
            className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {MODELS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className={cn(
            "flex items-center gap-1 text-xs px-2 py-1.5 rounded border transition-colors mt-5",
            showSettings
              ? "border-primary text-primary bg-primary/10"
              : "border-border text-muted-foreground hover:border-primary/50"
          )}
        >
          <Settings2 className="w-3.5 h-3.5" />
          音频设置
        </button>
      </div>

      {showSettings && (
        <AudioSettings value={audioSetting} onChange={setAudioSetting} />
      )}

      <button
        onClick={handleGenerate}
        disabled={mutation.isPending}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/80 transition-colors disabled:opacity-50"
      >
        {mutation.isPending ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            生成中…
          </>
        ) : (
          <>
            <Wand2 className="w-4 h-4" />
            开始生成纯音乐
          </>
        )}
      </button>

      {mutation.isError && (
        <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
          {String(mutation.error)}
        </div>
      )}
    </div>
  );
}
