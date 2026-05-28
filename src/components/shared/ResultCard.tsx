import { AudioPlayer } from "./AudioPlayer";
import { formatDuration } from "@/lib/utils";
import type { MusicGenerationResult } from "@/api/types";
import { Music } from "lucide-react";

interface ResultCardProps {
  result: MusicGenerationResult;
}

const MODEL_LABEL: Record<string, string> = {
  "music-2.6": "MusicGen 2.6",
  "music-cover": "MusicCover",
  "music-2.6-free": "MusicGen 2.6 (免费)",
  "music-cover-free": "MusicCover (免费)",
};

export function ResultCard({ result }: ResultCardProps) {
  const audioSrc = result.audioBlobUrl ?? result.audioUrl;

  return (
    <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
          <Music className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {result.prompt ?? "生成的音乐"}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-muted-foreground">
              {MODEL_LABEL[result.model] ?? result.model}
            </span>
            {result.duration != null && (
              <span className="text-xs text-muted-foreground">
                · {formatDuration(result.duration)}
              </span>
            )}
          </div>
        </div>
        <time className="text-xs text-muted-foreground flex-shrink-0">
          {new Date(result.createdAt).toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </time>
      </div>

      <AudioPlayer src={audioSrc} title={result.prompt} />

      {result.lyrics && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer hover:text-foreground transition-colors">
            查看歌词
          </summary>
          <pre className="mt-2 p-2 bg-muted rounded text-xs whitespace-pre-wrap leading-5">
            {result.lyrics}
          </pre>
        </details>
      )}
    </div>
  );
}
