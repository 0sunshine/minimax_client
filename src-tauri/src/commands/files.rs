use serde::{Deserialize, Serialize};
use tauri::AppHandle;

use super::{load_api_key, load_api_host};

// B6: download_url 不在 retrieve 响应中，已移除；文件内容由 retrieve_content 获取
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FileObject {
    pub file_id: serde_json::Value, // 实际为 int64，用 Value 兼容序列化
    pub bytes: Option<i64>,
    pub created_at: Option<i64>,
    pub filename: Option<String>,
    pub purpose: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct BaseResp {
    pub status_code: i32,
    pub status_msg: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UploadFileResponse {
    pub file: Option<FileObject>,
    pub base_resp: BaseResp,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ListFilesResponse {
    pub files: Option<Vec<FileObject>>,
    pub base_resp: BaseResp,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct RetrieveFileResponse {
    pub file: Option<FileObject>,
    pub base_resp: BaseResp,
}

/// 上传文件（multipart/form-data）
/// file_path: 本地文件绝对路径
/// purpose: "voice_clone"
#[tauri::command]
pub async fn upload_file(
    app: AppHandle,
    file_path: String,
    purpose: String,
) -> Result<UploadFileResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/files/upload", host);

    // 读取文件
    let file_bytes = tokio::fs::read(&file_path)
        .await
        .map_err(|e| format!("读取文件失败: {e}"))?;

    let filename = std::path::Path::new(&file_path)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("file")
        .to_string();

    let part = reqwest::multipart::Part::bytes(file_bytes)
        .file_name(filename)
        .mime_str("audio/mpeg")
        .map_err(|e| format!("设置 MIME 失败: {e}"))?;

    let form = reqwest::multipart::Form::new()
        .text("purpose", purpose)
        .part("file", part);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .multipart(form)
        .send()
        .await
        .map_err(|e| format!("上传请求失败: {e}"))?;

    let result: UploadFileResponse = resp
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {e}"))?;

    if result.base_resp.status_code != 0 {
        return Err(format!(
            "API 错误 {}: {}",
            result.base_resp.status_code, result.base_resp.status_msg
        ));
    }

    Ok(result)
}

/// 获取文件列表
#[tauri::command]
pub async fn list_files(
    app: AppHandle,
    purpose: Option<String>,
) -> Result<ListFilesResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);

    let mut url = format!("{}/v1/files/list", host);
    if let Some(p) = purpose {
        url = format!("{}?purpose={}", url, p);
    }

    let client = reqwest::Client::new();
    let resp = client
        .get(&url)
        .bearer_auth(&api_key)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: ListFilesResponse = resp
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {e}"))?;

    if result.base_resp.status_code != 0 {
        return Err(format!(
            "API 错误 {}: {}",
            result.base_resp.status_code, result.base_resp.status_msg
        ));
    }

    Ok(result)
}

/// 检索文件信息（获取 download_url）
#[tauri::command]
pub async fn retrieve_file(
    app: AppHandle,
    file_id: String,
) -> Result<RetrieveFileResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/files/retrieve?file_id={}", host, file_id);

    let client = reqwest::Client::new();
    let resp = client
        .get(&url)
        .bearer_auth(&api_key)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: RetrieveFileResponse = resp
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {e}"))?;

    if result.base_resp.status_code != 0 {
        return Err(format!(
            "API 错误 {}: {}",
            result.base_resp.status_code, result.base_resp.status_msg
        ));
    }

    Ok(result)
}

/// 删除文件
/// B2: 正确方式为 POST /v1/files/delete，body 中 file_id 必须为 JSON 数字
#[tauri::command]
pub async fn delete_file(app: AppHandle, file_id: String) -> Result<(), String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/files/delete", host);

    // file_id 解析为 i64 数字；若解析失败则作为字符串传递
    let body = if let Ok(id_num) = file_id.parse::<i64>() {
        serde_json::json!({ "file_id": id_num })
    } else {
        serde_json::json!({ "file_id": file_id })
    };

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&body)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let json: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {e}"))?;

    let status_code = json
        .get("base_resp")
        .and_then(|b| b.get("status_code"))
        .and_then(|c| c.as_i64())
        .unwrap_or(-1);

    if status_code != 0 {
        let msg = json
            .get("base_resp")
            .and_then(|b| b.get("status_msg"))
            .and_then(|m| m.as_str())
            .unwrap_or("未知错误");
        return Err(format!("API 错误 {}: {}", status_code, msg));
    }

    Ok(())
}

/// 下载文件内容（字节流）
/// B6: /v1/files/retrieve 只返回元数据，实际内容通过此端点获取
/// 返回 base64 编码的字节内容，前端解码后可用作 audio_base64
#[tauri::command]
pub async fn retrieve_file_content(
    app: AppHandle,
    file_id: String,
) -> Result<String, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/files/retrieve_content?file_id={}", host, file_id);

    let client = reqwest::Client::new();
    let resp = client
        .get(&url)
        .bearer_auth(&api_key)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    if !resp.status().is_success() {
        return Err(format!("HTTP 错误: {}", resp.status()));
    }

    let bytes = resp
        .bytes()
        .await
        .map_err(|e| format!("读取响应体失败: {e}"))?;

    // 返回 base64 编码，前端可直接用作 audio_base64
    use base64::Engine;
    Ok(base64::engine::general_purpose::STANDARD.encode(&bytes))
}
