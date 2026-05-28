import { useState, useEffect } from "react";
import { X, Eye, EyeOff, Key, Globe } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { cn } from "@/lib/utils";

export function ApiKeyDialog() {
  const { apiKey, apiHost, apiKeyDialogOpen, closeApiKeyDialog, saveApiKey, saveApiHost } =
    useAppStore();

  const [keyDraft, setKeyDraft] = useState(apiKey);
  const [hostDraft, setHostDraft] = useState(apiHost);
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (apiKeyDialogOpen) {
      setKeyDraft(apiKey);
      setHostDraft(apiHost);
    }
  }, [apiKeyDialogOpen, apiKey, apiHost]);

  if (!apiKeyDialogOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([saveApiKey(keyDraft), saveApiHost(hostDraft)]);
      closeApiKeyDialog();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={closeApiKeyDialog}
      />
      <div className="relative z-10 w-full max-w-md mx-4 bg-card rounded-2xl border border-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            <h2 className="text-base font-semibold text-foreground">API 设置</h2>
          </div>
          <button
            onClick={closeApiKeyDialog}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          {/* API Key */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground flex items-center gap-1">
              <Key className="w-3.5 h-3.5" /> API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="输入 MiniMax API Key…"
                className="w-full pr-10 pl-3 py-2 bg-input border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              密钥仅存储在本地，不会上传到任何服务器。
            </p>
          </div>

          {/* API Host */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" /> API Host
            </label>
            <input
              type="text"
              value={hostDraft}
              onChange={(e) => setHostDraft(e.target.value)}
              placeholder="https://api.minimaxi.com"
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-5 border-t border-border">
          <button
            onClick={closeApiKeyDialog}
            className="px-4 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !keyDraft}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white transition-colors",
              "hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {saving ? "保存中…" : "保存"}
          </button>
        </div>
      </div>
    </div>
  );
}
