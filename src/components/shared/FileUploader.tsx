import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Upload, FileAudio, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  /** 选中文件后的回调，返回本地绝对路径 */
  onFileSelected: (path: string, filename: string) => void;
  /** 当前已选路径 */
  selectedPath?: string;
  onClear?: () => void;
  accept?: string;
  className?: string;
  label?: string;
  uploading?: boolean;
}

export function FileUploader({
  onFileSelected,
  selectedPath,
  onClear,
  className,
  label = "选择音频文件",
  uploading,
}: FileUploaderProps) {
  const [dragging, setDragging] = useState(false);

  const handleClick = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: "音频", extensions: ["mp3", "wav", "m4a", "ogg", "flac"] }],
      });
      if (typeof selected === "string") {
        const parts = selected.replace(/\\/g, "/").split("/");
        onFileSelected(selected, parts[parts.length - 1]);
      }
    } catch {
      // user cancelled
    }
  };

  if (selectedPath) {
    const filename = selectedPath.replace(/\\/g, "/").split("/").pop() ?? selectedPath;
    return (
      <div className={cn("flex items-center gap-3 p-3 bg-input border border-border rounded-lg", className)}>
        <FileAudio className="w-5 h-5 text-primary flex-shrink-0" />
        <span className="flex-1 text-sm truncate text-foreground">{filename}</span>
        {uploading ? (
          <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        ) : (
          onClear && (
            <button onClick={onClear} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onDragEnter={() => setDragging(true)}
      onDragLeave={() => setDragging(false)}
      onDragOver={(e) => e.preventDefault()}
      className={cn(
        "w-full flex flex-col items-center justify-center gap-2 p-6",
        "border-2 border-dashed rounded-lg transition-colors",
        dragging
          ? "border-primary bg-primary/10"
          : "border-border hover:border-primary/50 hover:bg-muted/50",
        className
      )}
    >
      <Upload className="w-8 h-8 text-muted-foreground" />
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-xs text-muted-foreground">支持 MP3、WAV、M4A、OGG、FLAC</span>
    </button>
  );
}
