import { cn } from "@/lib/utils";

interface LyricsEditorProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
  maxChars?: number;
}

// 段落标签列表（MiniMax 格式）
const TAGS = ["[Verse]", "[Pre-Chorus]", "[Chorus]", "[Bridge]", "[Outro]", "[Intro]"];

function highlightLyrics(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const tag = TAGS.find((t) => line.trim().startsWith(t));
    if (tag) {
      const rest = line.slice(line.indexOf(tag) + tag.length);
      return (
        <div key={i} className="leading-6">
          <span className="text-primary font-semibold text-xs">{tag}</span>
          <span className="text-foreground">{rest}</span>
        </div>
      );
    }
    return (
      <div key={i} className="leading-6 text-foreground">
        {line || " "}
      </div>
    );
  });
}

export function LyricsEditor({
  value,
  onChange,
  placeholder,
  readOnly,
  className,
  maxChars = 2000,
}: LyricsEditorProps) {
  return (
    <div className={cn("relative flex flex-col gap-1", className)}>
      {/* 段落标签快捷插入 */}
      {!readOnly && (
        <div className="flex flex-wrap gap-1 mb-1">
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onChange(value + (value ? "\n" : "") + tag + "\n")}
              className="text-xs px-2 py-0.5 rounded bg-muted hover:bg-primary/20 hover:text-primary text-muted-foreground transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
          placeholder={placeholder ?? "在此输入歌词…"}
          maxLength={maxChars}
          className={cn(
            "w-full min-h-[200px] resize-y rounded-lg bg-input border border-border p-3 text-sm",
            "font-mono leading-6 text-transparent caret-foreground",
            "focus:outline-none focus:ring-1 focus:ring-ring",
            "placeholder:text-muted-foreground",
            readOnly && "opacity-70 cursor-default"
          )}
          style={{ color: "transparent" }}
        />
        {/* 高亮覆盖层 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 p-3 text-sm font-mono leading-6 overflow-hidden whitespace-pre-wrap break-words"
        >
          {highlightLyrics(value)}
        </div>
      </div>

      <div className="flex justify-end text-xs text-muted-foreground">
        {value.length} / {maxChars}
      </div>
    </div>
  );
}
