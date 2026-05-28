import { cn } from "@/lib/utils";
import type { AudioSetting } from "@/api/types";

interface AudioSettingsProps {
  value: AudioSetting;
  onChange: (v: AudioSetting) => void;
  className?: string;
}

export function AudioSettings({ value, onChange, className }: AudioSettingsProps) {
  const set = <K extends keyof AudioSetting>(k: K, v: AudioSetting[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className={cn("grid grid-cols-3 gap-3", className)}>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-muted-foreground">采样率</label>
        <select
          value={value.sample_rate ?? ""}
          onChange={(e) =>
            set("sample_rate", e.target.value ? (Number(e.target.value) as AudioSetting["sample_rate"]) : undefined)
          }
          className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="">默认</option>
          <option value="16000">16 kHz</option>
          <option value="24000">24 kHz</option>
          <option value="32000">32 kHz</option>
          <option value="44100">44.1 kHz</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-muted-foreground">比特率</label>
        <select
          value={value.bitrate ?? ""}
          onChange={(e) =>
            set("bitrate", e.target.value ? (Number(e.target.value) as AudioSetting["bitrate"]) : undefined)
          }
          className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="">默认</option>
          <option value="32000">32 kbps</option>
          <option value="64000">64 kbps</option>
          <option value="128000">128 kbps</option>
          <option value="256000">256 kbps</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-muted-foreground">格式</label>
        <select
          value={value.format ?? ""}
          onChange={(e) =>
            set("format", (e.target.value || undefined) as AudioSetting["format"])
          }
          className="bg-input border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="">默认 (mp3)</option>
          <option value="mp3">MP3</option>
          <option value="wav">WAV</option>
          <option value="pcm">PCM</option>
        </select>
      </div>
    </div>
  );
}
