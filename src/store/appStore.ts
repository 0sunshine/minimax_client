import { create } from "zustand";
import { getApiKey, setApiKey, getApiHost, setApiHost } from "@/api/settings";

interface AppState {
  apiKey: string;
  apiHost: string;
  apiKeyDialogOpen: boolean;

  // actions
  loadSettings: () => Promise<void>;
  saveApiKey: (key: string) => Promise<void>;
  saveApiHost: (host: string) => Promise<void>;
  openApiKeyDialog: () => void;
  closeApiKeyDialog: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  apiKey: "",
  apiHost: "https://api.minimaxi.com",
  apiKeyDialogOpen: false,

  loadSettings: async () => {
    const [key, host] = await Promise.all([getApiKey(), getApiHost()]);
    set({ apiKey: key, apiHost: host });
  },

  saveApiKey: async (key: string) => {
    await setApiKey(key);
    set({ apiKey: key });
  },

  saveApiHost: async (host: string) => {
    await setApiHost(host);
    set({ apiHost: host });
  },

  openApiKeyDialog: () => set({ apiKeyDialogOpen: true }),
  closeApiKeyDialog: () => set({ apiKeyDialogOpen: false }),
}));
