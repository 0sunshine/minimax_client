import { useEffect } from "react";
import { Key } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { ApiKeyDialog } from "@/components/settings/ApiKeyDialog";
import { useAppStore } from "@/store/appStore";
import { useMusicStore } from "@/store/musicStore";
import { MusicPage } from "@/pages/MusicPage";
import { FilesPage } from "@/pages/FilesPage";
import { VoicePage } from "@/pages/VoicePage";

export function AppShell() {
  const { apiKey, loadSettings, openApiKeyDialog } = useAppStore();
  const { activePage } = useMusicStore();

  useEffect(() => {
    loadSettings().then(() => {
      // If no key, prompt user immediately
    });
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-card flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            <h1 className="text-sm font-semibold text-foreground">
              MiniMax 音乐生成工作台
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {!apiKey && (
              <span className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full">
                未设置 API Key
              </span>
            )}
            <button
              onClick={openApiKeyDialog}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Key className="w-3.5 h-3.5" />
              API Key
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-hidden">
          {activePage === "music" && <MusicPage />}
          {activePage === "files" && <FilesPage />}
          {activePage === "voice" && <VoicePage />}
        </main>
      </div>

      <ApiKeyDialog />
    </div>
  );
}
