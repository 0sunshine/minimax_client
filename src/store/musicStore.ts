import { create } from "zustand";
import type { MusicMode, MusicGenerationResult } from "@/api/types";

interface MusicWorkspaceState {
  activeMode: MusicMode;
  activePage: "music" | "files" | "voice";

  // ── 模式1: 文字→歌曲 ─────────────────────────────────────────────
  lyricsGenPrompt: string;
  generatedLyrics: string | null;
  editedLyrics: string;
  stylePrompt: string;

  // ── 模式2: 纯音乐 ──────────────────────────────────────────────
  instrumentalPrompt: string;

  // ── 模式3: 一步翻唱 ────────────────────────────────────────────
  quickCoverAudioUrl: string;
  quickCoverAudioBase64: string | null; // 本地文件上传后的 base64，优先于 URL
  quickCoverStylePrompt: string;

  // ── 模式4: 两步翻唱 ────────────────────────────────────────────
  advancedSourceAudioUrl: string;
  advancedSourceAudioBase64: string | null; // 本地文件上传后的 base64
  coverFeatureId: string | null;
  coverFeatureExpiry: Date | null;
  extractedLyrics: string | null;
  editedCoverLyrics: string;
  advancedStylePrompt: string;

  // ── 共享：生成结果 ─────────────────────────────────────────────
  lastResult: MusicGenerationResult | null;
  resultHistory: MusicGenerationResult[];

  // ── Actions ───────────────────────────────────────────────────
  setActiveMode: (mode: MusicMode) => void;
  setActivePage: (page: "music" | "files" | "voice") => void;

  // 模式1
  setLyricsGenPrompt: (v: string) => void;
  setGeneratedLyrics: (lyrics: string) => void;
  setEditedLyrics: (v: string) => void;
  setStylePrompt: (v: string) => void;

  // 模式2
  setInstrumentalPrompt: (v: string) => void;

  // 模式3
  setQuickCoverAudioUrl: (url: string) => void;
  setQuickCoverAudioBase64: (b64: string | null) => void;
  setQuickCoverStylePrompt: (v: string) => void;

  // 模式4
  setAdvancedSourceAudioUrl: (url: string) => void;
  setAdvancedSourceAudioBase64: (b64: string | null) => void;
  setCoverFeatureId: (id: string) => void;
  setCoverFeatureExpiry: (d: Date) => void;
  setExtractedLyrics: (lyrics: string) => void;
  setEditedCoverLyrics: (v: string) => void;
  setAdvancedStylePrompt: (v: string) => void;
  clearCoverFeature: () => void;

  // 结果
  addResult: (result: MusicGenerationResult) => void;
  setLastResult: (result: MusicGenerationResult) => void;

  /**
   * 从文件管理页注入翻唱参考音频 URL，并自动跳转到对应模式。
   * mode='quick'  → 填入 quickCoverAudioUrl，切换到 quick-cover
   * mode='advanced' → 填入 advancedSourceAudioUrl，切换到 advanced-cover
   */
  injectAudioUrl: (url: string, mode: "quick" | "advanced") => void;

  /**
   * 从文件管理页注入翻唱参考音频 base64，并自动跳转到对应模式。
   * 用于本地上传文件（API 无 download_url，通过 retrieve_content 获取字节流）
   */
  injectAudioBase64: (b64: string, mode: "quick" | "advanced") => void;
}

export const useMusicStore = create<MusicWorkspaceState>((set) => ({
  activeMode: "text-to-song",
  activePage: "music",

  // 模式1
  lyricsGenPrompt: "",
  generatedLyrics: null,
  editedLyrics: "",
  stylePrompt: "",

  // 模式2
  instrumentalPrompt: "",

  // 模式3
  quickCoverAudioUrl: "",
  quickCoverAudioBase64: null,
  quickCoverStylePrompt: "",

  // 模式4
  advancedSourceAudioUrl: "",
  advancedSourceAudioBase64: null,
  coverFeatureId: null,
  coverFeatureExpiry: null,
  extractedLyrics: null,
  editedCoverLyrics: "",
  advancedStylePrompt: "",

  // 结果
  lastResult: null,
  resultHistory: [],

  // ─── Actions ───────────────────────────────────────────────────────
  setActiveMode: (mode) => set({ activeMode: mode }),
  setActivePage: (page) => set({ activePage: page }),

  setLyricsGenPrompt: (v) => set({ lyricsGenPrompt: v }),
  setGeneratedLyrics: (lyrics) => set({ generatedLyrics: lyrics, editedLyrics: lyrics }),
  setEditedLyrics: (v) => set({ editedLyrics: v }),
  setStylePrompt: (v) => set({ stylePrompt: v }),

  setInstrumentalPrompt: (v) => set({ instrumentalPrompt: v }),

  setQuickCoverAudioUrl: (url) => set({ quickCoverAudioUrl: url, quickCoverAudioBase64: null }),
  setQuickCoverAudioBase64: (b64) => set({ quickCoverAudioBase64: b64, quickCoverAudioUrl: "" }),
  setQuickCoverStylePrompt: (v) => set({ quickCoverStylePrompt: v }),

  setAdvancedSourceAudioUrl: (url) => set({ advancedSourceAudioUrl: url, advancedSourceAudioBase64: null }),
  setAdvancedSourceAudioBase64: (b64) => set({ advancedSourceAudioBase64: b64, advancedSourceAudioUrl: "" }),
  setCoverFeatureId: (id) => {
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24);
    set({ coverFeatureId: id, coverFeatureExpiry: expiry });
  },
  setCoverFeatureExpiry: (d) => set({ coverFeatureExpiry: d }),
  setExtractedLyrics: (lyrics) =>
    set({ extractedLyrics: lyrics, editedCoverLyrics: lyrics }),
  setEditedCoverLyrics: (v) => set({ editedCoverLyrics: v }),
  setAdvancedStylePrompt: (v) => set({ advancedStylePrompt: v }),
  clearCoverFeature: () =>
    set({
      coverFeatureId: null,
      coverFeatureExpiry: null,
      extractedLyrics: null,
      editedCoverLyrics: "",
    }),

  addResult: (result) =>
    set((s) => ({
      lastResult: result,
      resultHistory: [result, ...s.resultHistory].slice(0, 50),
    })),
  setLastResult: (result) => set({ lastResult: result }),

  injectAudioUrl: (url, mode) => {
    if (mode === "quick") {
      set({
        activePage: "music",
        activeMode: "quick-cover",
        quickCoverAudioUrl: url,
        quickCoverAudioBase64: null,
      });
    } else {
      set({
        activePage: "music",
        activeMode: "advanced-cover",
        advancedSourceAudioUrl: url,
        advancedSourceAudioBase64: null,
      });
    }
  },

  injectAudioBase64: (b64, mode) => {
    if (mode === "quick") {
      set({
        activePage: "music",
        activeMode: "quick-cover",
        quickCoverAudioBase64: b64,
        quickCoverAudioUrl: "",
      });
    } else {
      set({
        activePage: "music",
        activeMode: "advanced-cover",
        advancedSourceAudioBase64: b64,
        advancedSourceAudioUrl: "",
      });
    }
  },
}));
