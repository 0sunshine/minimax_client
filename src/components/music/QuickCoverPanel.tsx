import { useState } from "react";
import { Wand2, Link, Settings2, FileAudio } from "lucide-react";
import { FileUploader } from "@/components/shared/FileUploader";
import { PromptInput } from "@/components/shared/PromptInput";
import { AudioSettings } from "@/components/shared/AudioSettings";
import { FlowArrow } from "@/components/shared/FlowArrow";
import { useFileUpload } from "@/hooks/useFileUpload";
import { useGenerateMusic } from "@/hooks/useGenerateMusic";
import { useMusicStore } from "@/store/musicStore";
import { retrieveFileContent } from "@/api/files";
import { cn } from "@/lib/utils";
import type { AudioSetting } from "@/api/types";

export function QuickCoverPanel() {
  const store = useMusicStore();
  const uploadMut = useFileUpload();
  const musicMut = useGenerateMusic();
  const [selectedPath, setSelectedPath] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [useUrl, setUseUrl] = useState(false);
  const [audioSetting, setAudioSetting] = useState<AudioSetting>({});
  const [showSettings, setShowSettings] = useState(false);

  const handleFileSelected = async (path: string) => {
    setSelectedPath(path);
    // Upload, then fetch bytes as base64 (API has no download_url field)
    const resp = await uploadMut.mutateAsync({ filePath: path, purpose: "voice_clone" });
    if (resp.file?.file_id) {
      const fileId = String(resp.file.file_id);
      const b64 = await retrieveFileContent(fileId);
      store.setQuickCoverAudioBase64(b64);
    }
  };

  const handleUseUrl = () => {
    if (urlInput.trim()) {
      store.setQuickCoverAudioUrl(urlInput.trim());
    }
  };

  const hasAudio = !!store.quickCoverAudioBase64 || !!store.quickCoverAudioUrl;

  const handleGenerate = () => {
    musicMut.mutate({
      model: "music-cover",
      prompt: store.quickCoverStylePrompt || undefined,
      audio_base64: store.quickCoverAudioBase64 || undefined,
      audio_url: !store.quickCoverAudioBase64 && store.quickCoverAudioUrl ? store.quickCoverAudioUrl : undefined,
      audio_setting: Object.keys(audioSetting).length > 0 ? audioSetting : undefined,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* ── STEP 1: 参考音频 ─────────────────────────────────────── */}
      <section className="rounded-xl border border-border p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">1</span>
            <h3 className="text-sm font-semibold text-foreground">参考音频</h3>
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
            onClear={() => { setSelectedPath(""); store.setQuickCoverAudioUrl(""); store.setQuickCoverAudioBase64(null); }}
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

        {uploadMut.isError && (
          <p className="text-xs text-destructive">{String(uploadMut.error)}</p>
        )}

        {store.quickCoverAudioBase64 && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 rounded-lg px-3 py-2">
            <FileAudio className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">已上传（base64 就绪）</span>
          </div>
        )}
        {!store.quickCoverAudioBase64 && store.quickCoverAudioUrl && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 rounded-lg px-3 py-2">
            <Link className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{store.quickCoverAudioUrl}</span>
          </div>
        )}
      </section>

      <FlowArrow label="音频 URL 自动填入" />

      {/* ── STEP 2: 翻唱生成 ─────────────────────────────────────── */}
      <section className={cn("rounded-xl border p-4 flex flex-col gap-3 transition-opacity", !hasAudio && "opacity-50 pointer-events-none", hasAudio ? "border-primary/30" : "border-border")}>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-bold">2</span>
          <h3 className="text-sm font-semibold text-foreground">翻唱生成</h3>
        </div>

        <PromptInput
          label="目标风格（可选）"
          value={store.quickCoverStylePrompt}
          onChange={store.setQuickCoverStylePrompt}
          placeholder="描述翻唱风格…例如：爵士，慵懒，萨克斯"
          rows={2}
        />

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">音频来源:</span>
          <span className="text-xs text-primary truncate">
            {store.quickCoverAudioBase64
              ? "本地文件（base64）"
              : store.quickCoverAudioUrl || "（等待填入）"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className={cn(
              "flex items-center gap-1 text-xs px-2 py-1.5 rounded border transition-colors",
              showSettings ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:border-primary/50"
            )}
          >
            <Settings2 className="w-3.5 h-3.5" />音频设置
          </button>
        </div>

        {showSettings && (
          <AudioSettings value={audioSetting} onChange={setAudioSetting} />
        )}

        <button
          onClick={handleGenerate}
          disabled={musicMut.isPending || !hasAudio}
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
