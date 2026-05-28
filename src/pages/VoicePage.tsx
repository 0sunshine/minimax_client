import { useState } from "react";
import { RefreshCw, Trash2, Play, Copy, CheckCheck, Mic2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useVoiceList, useDeleteVoice, useCloneVoice, useDesignVoice } from "@/hooks/useVoiceList";
import { useFileList } from "@/hooks/useFileList";
import { AudioPlayer } from "@/components/shared/AudioPlayer";
import { cn } from "@/lib/utils";
import type { VoiceInfo, VoiceModel } from "@/api/types";

const VOICE_MODELS: VoiceModel[] = [
  "speech-2.8-hd",
  "speech-2.8-turbo",
  "speech-2.6-hd",
  "speech-2.6-turbo",
];

// Mapped groups from API response keys to display labels
const VOICE_GROUPS: { apiKey: "system_voice" | "voice_cloning" | "voice_generation" | "music_generation"; label: string; deletable: boolean }[] = [
  { apiKey: "system_voice",    label: "系统音色",   deletable: false },
  { apiKey: "voice_cloning",   label: "克隆音色",   deletable: true  },
  { apiKey: "voice_generation",label: "设计音色",   deletable: true  },
  { apiKey: "music_generation",label: "音乐音色",   deletable: false },
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
      title="复制 ID"
    >
      {copied ? <CheckCheck className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function VoiceGroupSection({
  label,
  voices,
  deletable,
  onDelete,
}: {
  label: string;
  voices: VoiceInfo[];
  deletable: boolean;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);

  if (voices.length === 0) return null;

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/50 hover:bg-muted transition-colors"
      >
        <span className="text-sm font-semibold text-foreground">
          {label} <span className="text-muted-foreground font-normal">({voices.length})</span>
        </span>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      {expanded && (
        <div className="divide-y divide-border/50">
          {voices.map((voice) => (
            <div key={voice.voice_id} className="relative flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {voice.voice_name ?? voice.voice_id}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground font-mono truncate">{voice.voice_id}</span>
                  {voice.created_time && (
                    <span className="text-[10px] px-1 py-0.5 rounded bg-muted text-muted-foreground flex-shrink-0">
                      {voice.created_time}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                {voice.demo_audio && (
                  <button
                    onClick={() => setPlayingId(playingId === voice.voice_id ? null : voice.voice_id)}
                    className="p-1.5 text-muted-foreground hover:text-primary transition-colors"
                    title="试听"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                )}
                <CopyButton text={voice.voice_id} />
                {deletable && (
                  <button
                    onClick={() => onDelete(voice.voice_id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {playingId === voice.voice_id && voice.demo_audio && (
                <div className="absolute right-4 bottom-full mb-1 z-10 w-64 shadow-xl">
                  <AudioPlayer src={voice.demo_audio} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function VoicePage() {
  const { data: voicesResp, isLoading, refetch } = useVoiceList();
  const deleteMut = useDeleteVoice();
  const cloneMut = useCloneVoice();
  const designMut = useDesignVoice();
  const { data: files = [] } = useFileList("voice_clone");

  const [cloneVoiceId, setCloneVoiceId] = useState("my_cloned_voice_" + Date.now().toString(36));
  const [cloneFileId, setCloneFileId] = useState("");
  const [cloneModel, setCloneModel] = useState<VoiceModel>("speech-2.8-hd");
  const [designPrompt, setDesignPrompt] = useState("");
  const [designModel, setDesignModel] = useState<VoiceModel>("speech-2.8-hd");

  const totalCount = voicesResp
    ? (voicesResp.system_voice?.length ?? 0) +
      (voicesResp.voice_cloning?.length ?? 0) +
      (voicesResp.voice_generation?.length ?? 0) +
      (voicesResp.music_generation?.length ?? 0)
    : 0;

  const handleClone = () => {
    cloneMut.mutate({
      voice_id: cloneVoiceId,
      file_id: cloneFileId,
      model: cloneModel,
    });
  };

  const handleDesign = () => {
    designMut.mutate({
      prompt: designPrompt,
      model: designModel,
    });
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Clone + Design */}
      <div className="w-80 flex-shrink-0 border-r border-border flex flex-col overflow-y-auto p-5 gap-5">
        {/* Clone Voice */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Mic2 className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">音色复刻</h3>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">Voice ID（自定义）</label>
              <input
                value={cloneVoiceId}
                onChange={(e) => setCloneVoiceId(e.target.value)}
                className="px-3 py-2 bg-input border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="my_voice_id"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">参考音频文件</label>
              <select
                value={cloneFileId}
                onChange={(e) => setCloneFileId(e.target.value)}
                className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">选择已上传文件…</option>
                {files.map((f) => (
                  <option key={String(f.file_id)} value={String(f.file_id)}>
                    {f.filename ?? String(f.file_id)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">模型</label>
              <select
                value={cloneModel}
                onChange={(e) => setCloneModel(e.target.value as VoiceModel)}
                className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {VOICE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <button
            onClick={handleClone}
            disabled={cloneMut.isPending || !cloneVoiceId || !cloneFileId}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50"
          >
            {cloneMut.isPending ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />复刻中…</>
            ) : (
              <><Mic2 className="w-4 h-4" />开始复刻</>
            )}
          </button>

          {cloneMut.isError && <p className="text-xs text-destructive">{String(cloneMut.error)}</p>}
          {cloneMut.isSuccess && cloneMut.data.voice_id && (
            <p className="text-xs text-green-400">✓ 复刻成功: {cloneMut.data.voice_id}</p>
          )}
        </section>

        <div className="border-t border-border" />

        {/* Design Voice */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">音色设计</h3>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">音色描述</label>
              <textarea
                value={designPrompt}
                onChange={(e) => setDesignPrompt(e.target.value)}
                placeholder="描述音色特征…例如：年轻女声，温柔，略带磁性"
                rows={3}
                className="px-3 py-2 bg-input border border-border rounded-lg text-sm resize-y focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">模型</label>
              <select
                value={designModel}
                onChange={(e) => setDesignModel(e.target.value as VoiceModel)}
                className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {VOICE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <button
            onClick={handleDesign}
            disabled={designMut.isPending || !designPrompt}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/80 transition-colors disabled:opacity-50"
          >
            {designMut.isPending ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />设计中…</>
            ) : (
              <><Sparkles className="w-4 h-4" />设计音色</>
            )}
          </button>

          {designMut.isError && <p className="text-xs text-destructive">{String(designMut.error)}</p>}
          {designMut.isSuccess && designMut.data.voice_id && (
            <div className="flex flex-col gap-1">
              <p className="text-xs text-green-400">✓ 设计成功: {designMut.data.voice_id}</p>
              {designMut.data.trial_audio && (
                <AudioPlayer src={designMut.data.trial_audio} title="试听设计音色" />
              )}
            </div>
          )}
        </section>
      </div>

      {/* Right: Voice list */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border flex-shrink-0">
          <h2 className="text-sm font-semibold text-foreground">
            音色列表
            {totalCount > 0 && <span className="ml-1 text-muted-foreground font-normal">({totalCount})</span>}
          </h2>
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin")} />
            刷新
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {isLoading ? (
            <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">加载中…</div>
          ) : !voicesResp || totalCount === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
              <Mic2 className="w-10 h-10 opacity-40" />
              <p className="text-sm">暂无音色</p>
            </div>
          ) : (
            VOICE_GROUPS.map((g) => {
              const voices = voicesResp[g.apiKey] ?? [];
              return (
                <VoiceGroupSection
                  key={g.apiKey}
                  label={g.label}
                  voices={voices}
                  deletable={g.deletable}
                  onDelete={(id) => deleteMut.mutate({ voiceId: id, voiceType: g.apiKey })}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
