use serde::{Deserialize, Serialize};
use tauri::AppHandle;

use super::{load_api_key, load_api_host};

#[derive(Debug, Serialize, Deserialize)]
pub struct BaseResp {
    pub status_code: i32,
    pub status_msg: String,
}

// ─── 音色快速复刻 ─────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct ClonePrompt {
    pub prompt_audio: String, // file_id
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CloneVoiceRequest {
    pub voice_id: String,
    pub file_id: String,
    pub model: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub clone_prompt: Option<ClonePrompt>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub noise_reduction: Option<bool>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CloneVoiceResponse {
    pub voice_id: Option<String>,
    pub demo_audio: Option<String>,
    pub base_resp: BaseResp,
}

// B3: 正确端点为 /v1/voice_clone，不是 /v1/voice_clone/clone
#[tauri::command]
pub async fn clone_voice(
    app: AppHandle,
    request: CloneVoiceRequest,
) -> Result<CloneVoiceResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/voice_clone", host);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: CloneVoiceResponse = resp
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

// ─── 音色设计 ─────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct DesignVoiceRequest {
    pub prompt: String,
    pub model: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
}

// B5: 响应字段为 trial_audio，不是 demo_audio
#[derive(Debug, Serialize, Deserialize)]
pub struct DesignVoiceResponse {
    pub voice_id: Option<String>,
    pub trial_audio: Option<String>, // B5: API 返回 trial_audio，非 demo_audio
    pub base_resp: BaseResp,
}

// B4: 正确端点为 /v1/voice_design，不是 /v1/voice_design/design
#[tauri::command]
pub async fn design_voice(
    app: AppHandle,
    request: DesignVoiceRequest,
) -> Result<DesignVoiceResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/voice_design", host);

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&request)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: DesignVoiceResponse = resp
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

// ─── 音色列表 (POST /v1/get_voice) ───────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct VoiceInfo {
    pub voice_id: String,
    pub voice_name: Option<String>,
    pub description: Option<serde_json::Value>,
    pub created_time: Option<String>,
    // 下列字段仅部分音色有
    pub demo_audio: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ListVoicesResponse {
    pub system_voice: Option<Vec<VoiceInfo>>,
    pub voice_cloning: Option<Vec<VoiceInfo>>,
    pub voice_generation: Option<Vec<VoiceInfo>>,
    pub music_generation: Option<Vec<VoiceInfo>>,
    pub base_resp: BaseResp,
}

#[tauri::command]
pub async fn list_voices(app: AppHandle) -> Result<ListVoicesResponse, String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/get_voice", host);

    let body = serde_json::json!({ "voice_type": "all" });

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .bearer_auth(&api_key)
        .json(&body)
        .send()
        .await
        .map_err(|e| format!("请求失败: {e}"))?;

    let result: ListVoicesResponse = resp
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

// ─── 删除音色 (POST /v1/delete_voice) ────────────────────────────────────────

#[tauri::command]
pub async fn delete_voice(
    app: AppHandle,
    voice_id: String,
    voice_type: String,
) -> Result<(), String> {
    let api_key = load_api_key(&app)?;
    let host = load_api_host(&app);
    let url = format!("{}/v1/delete_voice", host);

    let body = serde_json::json!({
        "voice_id": voice_id,
        "voice_type": voice_type,
    });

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
