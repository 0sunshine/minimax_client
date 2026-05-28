use serde::{Deserialize, Serialize};
use tauri::AppHandle;

use super::{load_api_key, load_api_host};

// ─── 歌词生成 ────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct GenerateLyricsRequest {
    pub mode: String,
    pub prompt: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub lyrics: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct BaseResp {
    pub status_code: i32,
    pub status_msg: String,
}

/// 实际响应：歌词直接在顶层，不包在 data 里
#[derive(Debug, Serialize, Deserialize)]
pub struct GenerateLyricsResponse {
    pub song_title: Option<String>,
    pub style_tags: Option<String>,
    pub lyrics: Option<String>,
    pub base_resp: BaseResp,
}

#[tauri::command]
pub async fn generate_lyrics(
    app: AppHandle,
    request: GenerateLyricsRequest,
) -> Result<GenerateLyricsResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/lyrics_generation", host);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: GenerateLyricsResponse = resp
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

// ─── 音乐生成 ────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct AudioSetting {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sample_rate: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub bitrate: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub format: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GenerateMusicRequest {
    pub model: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub prompt: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub lyrics: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub stream: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub output_format: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio_setting: Option<AudioSetting>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub aigc_watermark: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub lyrics_optimizer: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub is_instrumental: Option<bool>,
    // 翻唱参数（三选一）
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio_url: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio_base64: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cover_feature_id: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MusicData {
    pub status: i32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ExtraInfo {
    pub music_duration: Option<i64>,
    pub music_sample_rate: Option<i32>,
    pub music_channel: Option<i32>,
    pub bitrate: Option<i32>,
    pub music_size: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GenerateMusicResponse {
    pub data: Option<MusicData>,
    pub base_resp: BaseResp,
    pub trace_id: Option<String>,
    pub extra_info: Option<ExtraInfo>,
}

#[tauri::command]
pub async fn generate_music(
    app: AppHandle,
    request: GenerateMusicRequest,
) -> Result<GenerateMusicResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/music_generation", host);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: GenerateMusicResponse = resp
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

// ─── 翻唱前处理 ──────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct PreprocessCoverRequest {
    pub model: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio_url: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub audio_base64: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PreprocessCoverResponse {
    pub cover_feature_id: Option<String>,
    pub formatted_lyrics: Option<String>,
    pub structure_result: Option<String>,
    pub audio_duration: Option<f64>,
    pub trace_id: Option<String>,
    pub base_resp: BaseResp,
}

#[tauri::command]
pub async fn preprocess_cover(
    app: AppHandle,
    request: PreprocessCoverRequest,
) -> Result<PreprocessCoverResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/music_cover_preprocess", host);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: PreprocessCoverResponse = resp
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
