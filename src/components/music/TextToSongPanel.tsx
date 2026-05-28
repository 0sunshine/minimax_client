import { useState } from "react";
import { Sparkles, Wand2, Settings2 } from "lucide-react";
import { PromptInput } from "@/components/shared/PromptInput";
import { LyricsEditor } from "@/components/shared/LyricsEditor";
import { AudioSettings } from "@/components/shared/AudioSettings";
import { FlowArrow } from "@/components/shared/FlowArrow";
import { useGenerateLyrics } from "@/hooks/useGenerateLyrics";
import { useGenerateMusic } from "@/hooks/useGenerateMusic";
import { useMusicStore } from "@/store/musicStore";
import { cn } from "@/lib/utils";
import type { AudioSetting, MusicModel } from "@/api/types";

const MODELS: { value: MusicModel; label: string }[] = [
  { value: "music-2.6",      label: "music-2.6" },
  { value: "music-2.6-free", label: "music-2.6-free（仅按量付费 Key）" },
];

export function TextToSongPanel() {
  const store = useMusicStore();
  const lyricsMut = useGenerateLyrics();
  const musicMut = useGenerateMusic();
  const [model, setModel] = useState<MusicModel>("music-2.6");
  const [audioSetting, setAudioSetting] = useState<AudioSetting>({});
  const [showSettings, setShowSettings] = useState(false);

  const handleGenLyrics = () => {
    lyricsMut.mutate(
      { mode: "write_full_song", prompt: store.lyricsGenPrompt },
      {
        onSuccess: (data) => {
          if (data.lyrics) {
            store.setGeneratedLyrics(data.lyrics);
          }
        },
      }
    );
  };

  const handleGenMusic = () => {
    musicMut.mutate({
      model,
      prompt: store.stylePrompt || undefined,
      lyrics: store.editedLyrics || undefined,
      audio_setting: Object.keys(audioSetting).length > 0 ? audioSetting : undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* ── STEP 1: 歌词生成 ─────────────────────────────────────── */}
      <section className="rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">1</span>
          <h3 className="text-sm font-semibold text-foreground">歌词生成 <span className="text-muted-foreground font-normal text-xs">（可选）</span></h3>
        </div>

        <PromptInput
          value={store.lyricsGenPrompt}
          onChange={store.setLyricsGenPrompt}
          placeholder="描述歌曲主题、情绪、风格…例如：一首关于夏日海边的轻松流行歌曲"
          rows={2}
        />

        <button
          onClick={handleGenLyrics}
          disabled={lyricsMut.isPending || !store.lyricsGenPrompt}
          className="flex items-center justify-center gap-2 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors disabled:opacity-50"
        >
          {lyricsMut.isPending ? (
            <><span className="w-3.5 h-3.5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />生成歌词中…</>
          ) : (
            <><Sparkles className="w-3.5 h-3.5" />生成歌词</>
          )}
        </button>

        {lyricsMut.isError && (
          <p className="text-xs text-destructive">{String(lyricsMut.error)}</p>
        )}
      </section>

      <FlowArrow label="歌词自动填入" />

      {/* ── STEP 2: 歌词编辑 ─────────────────────────────────────── */}
      <section className="rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">2</span>
          <h3 className="text-sm font-semibold text-foreground">歌词编辑</h3>
        </div>
        <LyricsEditor
          value={store.editedLyrics}
          onChange={store.setEditedLyrics}
          placeholder="可手动输入或由上方生成后自动填入…"
        />
      </section>

      <FlowArrow label="歌词传入" />

      {/* ── STEP 3: 音乐生成 ─────────────────────────────────────── */}
      <section className="rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">3</span>
          <h3 className="text-sm font-semibold text-foreground">音乐生成</h3>
        </div>

        <PromptInput
          label="风格描述（可选）"
          value={store.stylePrompt}
          onChange={store.setStylePrompt}
          placeholder="描述音乐风格…例如：流行，钢琴主导，轻快节奏"
          rows={2}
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
              showSettings ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:border-primary/50"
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
          onClick={handleGenMusic}
          disabled={musicMut.isPending}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/80 transition-colors disabled:opacity-50"
        >
          {musicMut.isPending ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />生成中…</>
          ) : (
            <><Wand2 className="w-4 h-4" />开始生成音乐</>
          )}
        </button>

        {musicMut.isError && (
          <p className="text-xs text-destructive">{String(musicMut.error)}</p>
        )}
      </section>
    </div>
  );
}
