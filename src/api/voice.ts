import { invoke } from "@tauri-apps/api/core";
import type {
  CloneVoiceRequest,
  CloneVoiceResponse,
  DesignVoiceRequest,
  DesignVoiceResponse,
  ListVoicesResponse,
} from "./types";

export async function cloneVoice(
  request: CloneVoiceRequest
): Promise<CloneVoiceResponse> {
  return invoke<CloneVoiceResponse>("clone_voice", { request });
}

export async function designVoice(
  request: DesignVoiceRequest
): Promise<DesignVoiceResponse> {
  return invoke<DesignVoiceResponse>("design_voice", { request });
}

export async function listVoices(): Promise<ListVoicesResponse> {
  return invoke<ListVoicesResponse>("list_voices");
}

export async function deleteVoice(voiceId: string, voiceType: string): Promise<void> {
  return invoke<void>("delete_voice", { voiceId, voiceType });
}
