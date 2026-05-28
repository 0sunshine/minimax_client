// ─── 公共 ─────────────────────────────────────────────────────────────────────

export interface BaseResp {
  status_code: number;
  status_msg: string;
}

export interface AudioSetting {
  sample_rate?: 16000 | 24000 | 32000 | 44100;
  bitrate?: 32000 | 64000 | 128000 | 256000;
  format?: "mp3" | "wav" | "pcm";
}

// ─── 歌词生成 ─────────────────────────────────────────────────────────────────

// B1: "continue" 模式所有参数组合均返回 2013，已从类型中移除
export type LyricsMode = "write_full_song" | "edit";

export interface GenerateLyricsRequest {
  mode: LyricsMode;
  prompt: string;
  lyrics?: string;
}

export interface GenerateLyricsResponse {
  song_title?: string;
  style_tags?: string;
  lyrics?: string;
  base_resp: BaseResp;
}

// ─── 音乐生成 ─────────────────────────────────────────────────────────────────

// B7: -free 系列仅支持按量付费 Key (sk-api-*)，Token Plan Key (sk-cp-*) 会得到 2061 错误
// Token Plan 用户应使用 music-2.6 / music-cover
export type MusicModel =
  | "music-2.6"
  | "music-cover"
  | "music-2.6-free"    // 仅 sk-api-* 按量付费 Key 可用
  | "music-cover-free"; // 仅 sk-api-* 按量付费 Key 可用

export interface GenerateMusicRequest {
  model: MusicModel;
  prompt?: string;
  lyrics?: string;
  stream?: boolean;
  output_format?: "url" | "hex";
  audio_setting?: AudioSetting;
  aigc_watermark?: boolean;
  lyrics_optimizer?: boolean;
  is_instrumental?: boolean;
  // 翻唱参数（三选一）
  audio_url?: string;
  audio_base64?: string;
  cover_feature_id?: string;
}

export interface MusicData {
  status: 1 | 2; // 1: 合成中, 2: 已完成
  audio?: string; // output_format=url 时为 URL；hex 时为 hex 字符串
}

export interface ExtraInfo {
  music_duration?: number;  // 单位：毫秒，前端需 ÷1000 转秒
  music_sample_rate?: number;
  music_channel?: number;
  bitrate?: number;
  music_size?: number;
}

export interface GenerateMusicResponse {
  data?: MusicData;
  base_resp: BaseResp;
  trace_id?: string;
  extra_info?: ExtraInfo;
  analysis_info?: unknown; // 响应中存在此字段（为 null），类型定义中保留
}

// URL 格式时，data.audio 就是 URL 字符串
export interface MusicGenerationResult {
  id: string; // 本地生成的唯一 ID
  createdAt: number;
  model: MusicModel;
  prompt?: string;
  lyrics?: string;
  audioUrl?: string;      // output_format=url 时
  audioHex?: string;      // output_format=hex 时
  audioBlobUrl?: string;  // hex 解码后的 Blob URL（本地运行时生成）
  duration?: number;      // 秒（已从毫秒转换）
  sampleRate?: number;
  format?: string;
  traceId?: string;
}

// ─── 翻唱前处理 ───────────────────────────────────────────────────────────────

export interface PreprocessCoverRequest {
  model: "music-cover";
  audio_url?: string;
  audio_base64?: string;
}

export interface PreprocessCoverResponse {
  cover_feature_id?: string;
  formatted_lyrics?: string;
  structure_result?: string;
  audio_duration?: number;
  trace_id?: string;
  base_resp: BaseResp;
}

// ─── 文件管理 ─────────────────────────────────────────────────────────────────

export interface FileObject {
  file_id: number;       // API 实际返回 Int64 数字
  bytes?: number;
  created_at?: number;
  filename?: string;
  purpose?: string;
  // B6: download_url 字段不存在于 retrieve 响应，已移除
  // 文件内容通过 retrieve_content 命令获取字节流
}

export interface UploadFileResponse {
  file?: FileObject;
  base_resp: BaseResp;
}

export interface ListFilesResponse {
  files?: FileObject[];
  base_resp: BaseResp;
}

export interface RetrieveFileResponse {
  file?: FileObject;
  base_resp: BaseResp;
}

// ─── 音色管理 ─────────────────────────────────────────────────────────────────

export type VoiceModel =
  | "speech-2.8-hd"
  | "speech-2.8-turbo"
  | "speech-2.6-hd"
  | "speech-2.6-turbo"
  | "speech-02-hd"
  | "speech-02-turbo";

export interface CloneVoiceRequest {
  voice_id: string;
  file_id: number | string; // API 接受 file_id 数值
  model: VoiceModel;
  clone_prompt?: { prompt_audio: string };
  text?: string;
  noise_reduction?: boolean;
}

export interface CloneVoiceResponse {
  voice_id?: string;
  demo_audio?: string;
  base_resp: BaseResp;
}

export interface DesignVoiceRequest {
  prompt: string;
  model: VoiceModel;
  text?: string;
}

// B5: 响应字段为 trial_audio，不是 demo_audio
export interface DesignVoiceResponse {
  voice_id?: string;
  trial_audio?: string; // 修正：API 实际返回 trial_audio 而非 demo_audio
  base_resp: BaseResp;
}

export interface VoiceInfo {
  voice_id: string;
  voice_name?: string;
  description?: unknown;
  created_time?: string;
  demo_audio?: string;
}

export interface ListVoicesResponse {
  system_voice?: VoiceInfo[];
  voice_cloning?: VoiceInfo[];
  voice_generation?: VoiceInfo[];
  music_generation?: VoiceInfo[];
  base_resp: BaseResp;
}

// ─── 应用状态 ─────────────────────────────────────────────────────────────────

export type MusicMode =
  | "text-to-song"
  | "instrumental"
  | "quick-cover"
  | "advanced-cover";

export type NavPage = "music" | "files" | "voice";
