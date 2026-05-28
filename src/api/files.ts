import { invoke } from "@tauri-apps/api/core";
import type {
  UploadFileResponse,
  ListFilesResponse,
  RetrieveFileResponse,
} from "./types";

export async function uploadFile(
  filePath: string,
  purpose: string
): Promise<UploadFileResponse> {
  return invoke<UploadFileResponse>("upload_file", { filePath, purpose });
}

export async function listFiles(
  purpose?: string
): Promise<ListFilesResponse> {
  return invoke<ListFilesResponse>("list_files", { purpose: purpose ?? null });
}

export async function retrieveFile(
  fileId: string
): Promise<RetrieveFileResponse> {
  return invoke<RetrieveFileResponse>("retrieve_file", { fileId });
}

export async function deleteFile(fileId: string): Promise<void> {
  return invoke<void>("delete_file", { fileId });
}

/** 下载文件内容，返回 base64 编码字符串，可直接用作 audio_base64 */
export async function retrieveFileContent(fileId: string): Promise<string> {
  return invoke<string>("retrieve_file_content", { fileId });
}
