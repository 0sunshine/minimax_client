import { invoke } from "@tauri-apps/api/core";

export async function getApiKey(): Promise<string> {
  return invoke<string>("get_api_key");
}

export async function setApiKey(key: string): Promise<void> {
  return invoke<void>("set_api_key", { key });
}

export async function getApiHost(): Promise<string> {
  return invoke<string>("get_api_host");
}

export async function setApiHost(host: string): Promise<void> {
  return invoke<void>("set_api_host", { host });
}
