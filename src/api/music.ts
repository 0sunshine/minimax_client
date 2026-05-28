import { invoke } from "@tauri-apps/api/core";
import type {
  GenerateLyricsRequest,
  GenerateLyricsResponse,
  GenerateMusicRequest,
  GenerateMusicResponse,
  PreprocessCoverRequest,
  PreprocessCoverResponse,
} from "./types";

export async function generateLyrics(
  request: GenerateLyricsRequest
): Promise<GenerateLyricsResponse> {
  return invoke<GenerateLyricsResponse>("generate_lyrics", { request });
}

export async function generateMusic(
  request: GenerateMusicRequest
): Promise<GenerateMusicResponse> {
  return invoke<GenerateMusicResponse>("generate_music", { request });
}

export async function preprocessCover(
  request: PreprocessCoverRequest
): Promise<PreprocessCoverResponse> {
  return invoke<PreprocessCoverResponse>("preprocess_cover", { request });
}
