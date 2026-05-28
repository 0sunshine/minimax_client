import { useState } from "react";
import { RefreshCw, Upload, Trash2, Music, FileAudio } from "lucide-react";
import { useFileList, useDeleteFile } from "@/hooks/useFileList";
import { useFileUpload } from "@/hooks/useFileUpload";
import { retrieveFileContent } from "@/api/files";
import { useMusicStore } from "@/store/musicStore";
import { open } from "@tauri-apps/plugin-dialog";
import { formatBytes, formatTime, cn } from "@/lib/utils";
import type { FileObject } from "@/api/types";

export function FilesPage() {
  const { data: files = [], isLoading, refetch } = useFileList();
  const deleteMut = useDeleteFile();
  const uploadMut = useFileUpload();
  const injectAudioBase64 = useMusicStore((s) => s.injectAudioBase64);
  const [purpose, setPurpose] = useState("voice_clone");

  const handleUpload = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: "音频", extensions: ["mp3", "wav", "m4a", "ogg", "flac"] }],
      });
      if (typeof selected === "string") {
        await uploadMut.mutateAsync({ filePath: selected, purpose });
      }
    } catch {
      // user cancelled
    }
  };

  const [fetchingCover, setFetchingCover] = useState<string | null>(null);

  const handleUseForCover = async (file: FileObject, mode: "quick" | "advanced") => {
    const fileId = String(file.file_id);
    setFetchingCover(fileId);
    try {
      // API has no download_url; fetch binary content as base64 and inject
      const b64 = await retrieveFileContent(fileId);
      injectAudioBase64(b64, mode);
    } finally {
      setFetchingCover(null);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-border flex-shrink-0">
        <h2 className="text-sm font-semibold text-foreground">文件管理</h2>
        <div className="flex-1" />
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="bg-input border border-border rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="voice_clone">voice_clone</option>
          <option value="">全部</option>
        </select>
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin")} />
          刷新
        </button>
        <button
          onClick={handleUpload}
          disabled={uploadMut.isPending}
          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/80 transition-colors disabled:opacity-50"
        >
          {uploadMut.isPending ? (
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          上传文件
        </button>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
            加载中…
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
            <FileAudio className="w-10 h-10 opacity-40" />
            <p className="text-sm">暂无文件</p>
            <p className="text-xs">上传音频文件用于翻唱参考</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card border-b border-border">
              <tr>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">文件名</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">大小</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">创建时间</th>
                <th className="px-4 py-2.5 text-xs font-medium text-muted-foreground text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={String(file.file_id)} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <FileAudio className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="truncate max-w-[200px]">{file.filename ?? String(file.file_id)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {file.bytes ? formatBytes(file.bytes) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {file.created_at ? formatTime(file.created_at) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {/* 用作翻唱音频 */}
                      <div className="relative group">
                        <button
                          disabled={fetchingCover === String(file.file_id)}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                        >
                          {fetchingCover === String(file.file_id) ? (
                            <span className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                          ) : (
                            <Music className="w-3.5 h-3.5" />
                          )}
                          用作翻唱
                        </button>
                        <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg overflow-hidden z-10 hidden group-hover:flex flex-col min-w-[120px]">
                          <button
                            onClick={() => handleUseForCover(file, "quick")}
                            className="px-3 py-2 text-xs text-left hover:bg-muted transition-colors"
                          >
                            一步翻唱
                          </button>
                          <button
                            onClick={() => handleUseForCover(file, "advanced")}
                            className="px-3 py-2 text-xs text-left hover:bg-muted transition-colors"
                          >
                            两步翻唱
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteMut.mutate(String(file.file_id))}
                        disabled={deleteMut.isPending}
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {uploadMut.isError && (
        <div className="px-5 py-3 text-xs text-destructive bg-destructive/10 border-t border-destructive/20">
          上传失败: {String(uploadMut.error)}
        </div>
      )}
    </div>
  );
}
