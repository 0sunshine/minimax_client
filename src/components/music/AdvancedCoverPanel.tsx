import { useState, useEffect } from "react";
import { Wand2, Link, Settings2, Clock, AlertCircle, RefreshCw, FileAudio } from "lucide-react";
import { FileUploader } from "@/components/shared/FileUploader";
import { LyricsEditor } from "@/components/shared/LyricsEditor";
import { PromptInput } from "@/components/shared/PromptInput";
import { AudioSettings } from "@/components/shared/AudioSettings";
import { FlowArrow } from "@/components/shared/FlowArrow";
import { useFileUpload } from "@/hooks/useFileUpload";
import { useCoverPreprocess } from "@/hooks/useCoverPreprocess";
import { useGenerateMusic } from "@/hooks/useGenerateMusic";
import { useMusicStore } from "@/store/musicStore";
import { retrieveFileContent } from "@/api/files";
import { formatCountdown, cn } from "@/lib/utils";
import type { AudioSetting } from "@/api/types";

export function AdvancedCoverPanel() {
  const store = useMusicStore();
  const uploadMut = useFileUpload();
  const preprocessMut = useCoverPreprocess();
  const musicMut = useGenerateMusic();
  const [selectedPath, setSelectedPath] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [useUrl, setUseUrl] = useState(false);
  const [audioSetting, setAudioSetting] = useState<AudioSetting>({});
  const [showSettings, setShowSettings] = useState(false);
  const [countdown, setCountdown] = useState("");

  // Countdown ticker
  useEffect(() => {
    if (!store.coverFeatureExpiry) return;
    const tick = () => setCountdown(formatCountdown(store.coverFeatureExpiry!.getTime()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [store.coverFeatureExpiry]);

  const isExpired =
    store.coverFeatureExpiry != null &&
    store.coverFeatureExpiry.getTime() < Date.now();

  const hasAudio = !!store.advancedSourceAudioBase64 || !!store.advancedSourceAudioUrl;

  const handleFileSelected = async (path: string) => {
    setSelectedPath(path);
    // Upload, then fetch bytes as base64 (API has no download_url field)
    const resp = await uploadMut.mutateAsync({ filePath: path, purpose: "voice_clone" });
    if (resp.file?.file_id) {
      const fileId = String(resp.file.file_id);
      const b64 = await retrieveFileContent(fileId);
      store.setAdvancedSourceAudioBase64(b64);
    }
  };

  const handleUseUrl = () => {
    if (urlInput.trim()) {
      store.setAdvancedSourceAudioUrl(urlInput.trim());
    }
  };

  const handlePreprocess = () => {
    preprocessMut.mutate({
      model: "music-cover",
      audio_base64: store.advancedSourceAudioBase64 || undefined,
      audio_url: !store.advancedSourceAudioBase64 && store.advancedSourceAudioUrl
        ? store.advancedSourceAudioUrl
        : undefined,
    });
  };

  const handleGenerate = () => {
    musicMut.mutate({
      model: "music-cover",
      prompt: store.advancedStylePrompt || undefined,
      cover_feature_id: store.coverFeatureId ?? undefined,
      lyrics: store.editedCoverLyrics || undefined,
      audio_setting: Object.keys(audioSetting).length > 0 ? audioSetting : undefined,
    });
  };

  const step2Active = !!store.coverFeatureId && !isExpired;
  const step3Active = step2Active;

  return (
    <div className="flex flex-col gap-4">
      {/* ── STEP 1: 参考音频 + 前处理 ──────────────────────────── */}
      <section className="rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">1</span>
            <h3 className="text-sm font-semibold text-foreground">参考音频 + 翻唱前处理</h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">免费</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setUseUrl(false)}
              className={cn("px-2 py-1 rounded", !useUrl ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground")}
            >
              本地文件
            </button>
            <button
              onClick={() => setUseUrl(true)}
              className={cn("px-2 py-1 rounded", useUrl ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground")}
            >
              URL
            </button>
          </div>
        </div>

        {!useUrl ? (
          <FileUploader
            onFileSelected={handleFileSelected}
            selectedPath={selectedPath}
            onClear={() => { setSelectedPath(""); store.setAdvancedSourceAudioUrl(""); store.setAdvancedSourceAudioBase64(null); }}
            uploading={uploadMut.isPending}
          />
        ) : (
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://…"
              className="flex-1 px-3 py-2 bg-input border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <button
              onClick={handleUseUrl}
              className="flex items-center gap-1 px-3 py-2 bg-secondary text-foreground rounded-lg text-sm hover:bg-secondary/80"
            >
              <Link className="w-3.5 h-3.5" /> 使用
            </button>
          </div>
        )}

        {store.advancedSourceAudioBase64 && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 rounded-lg px-3 py-2">
            <FileAudio className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">已上传（base64 就绪）</span>
          </div>
        )}
        {!store.advancedSourceAudioBase64 && store.advancedSourceAudioUrl && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 rounded-lg px-3 py-2">
            <Link className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{store.advancedSourceAudioUrl}</span>
          </div>
        )}

        <button
          onClick={handlePreprocess}
          disabled={preprocessMut.isPending || !hasAudio}
          className="flex items-center justify-center gap-2 py-2 rounded-lg bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors disabled:opacity-50"
        >
          {preprocessMut.isPending ? (
            <><span className="w-3.5 h-3.5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />提取中…</>
          ) : (
            <><RefreshCw className="w-3.5 h-3.5" />翻唱前处理（提取歌词）</>
          )}
        </button>

        {preprocessMut.isError && (
          <p className="text-xs text-destructive">{String(preprocessMut.error)}</p>
        )}
      </section>

      <FlowArrow label="cover_feature_id + 歌词自动携带" />

      {/* ── STEP 2: 编辑提取的歌词 ──────────────────────────────── */}
      <section className={cn("rounded-xl border p-4 flex flex-col gap-3 transition-opacity", !store.coverFeatureId && "opacity-50 pointer-events-none", step2Active ? "border-primary/30" : "border-border")}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">2</span>
            <h3 className="text-sm font-semibold text-foreground">编辑提取的歌词</h3>
          </div>
          {store.coverFeatureId && (
            <div className={cn("flex items-center gap-1 text-xs", isExpired ? "text-destructive" : "text-muted-foreground")}>
              {isExpired ? (
                <AlertCircle className="w-3.5 h-3.5" />
              ) : (
                <Clock className="w-3.5 h-3.5" />
              )}
              {isExpired ? "已过期，请重新处理" : countdown}
            </div>
          )}
        </div>

        {store.coverFeatureId && (
          <div className="text-xs text-muted-foreground bg-muted rounded px-2 py-1">
            cover_feature_id: <span className="text-foreground font-mono">{store.coverFeatureId}</span>
          </div>
        )}

        <LyricsEditor
          value={store.editedCoverLyrics}
          onChange={store.setEditedCoverLyrics}
          placeholder="前处理完成后，ASR 提取的歌词会自动填入…"
        />
      </section>

      <FlowArrow label="携带到翻唱生成" />

      {/* ── STEP 3: 翻唱生成 ─────────────────────────────────────── */}
      <section className={cn("rounded-xl border p-4 flex flex-col gap-3 transition-opacity", !step3Active && "opacity-50 pointer-events-none", step3Active ? "border-primary/30" : "border-border")}>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">3</span>
          <h3 className="text-sm font-semibold text-foreground">翻唱生成</h3>
        </div>

        <PromptInput
          label="目标风格（可选）"
          value={store.advancedStylePrompt}
          onChange={store.setAdvancedStylePrompt}
          placeholder="描述翻唱后想要的风格、情绪…"
          rows={2}
        />

        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className={cn(
            "flex items-center gap-1 text-xs px-2 py-1.5 rounded border transition-colors self-start",
            showSettings ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:border-primary/50"
          )}
        >
          <Settings2 className="w-3.5 h-3.5" />音频设置
        </button>

        {showSettings && (
          <AudioSettings value={audioSetting} onChange={setAudioSetting} />
        )}

        <button
          onClick={handleGenerate}
          disabled={musicMut.isPending || !step3Active}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/80 transition-colors disabled:opacity-50"
        >
          {musicMut.isPending ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />翻唱中…</>
          ) : (
            <><Wand2 className="w-4 h-4" />开始翻唱</>
          )}
        </button>

        {musicMut.isError && (
          <p className="text-xs text-destructive">{String(musicMut.error)}</p>
        )}
      </section>
    </div>
  );
}
