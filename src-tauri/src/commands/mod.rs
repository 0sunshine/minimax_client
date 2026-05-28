pub mod settings;
pub mod music;
pub mod files;
pub mod voice;

use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

const STORE_PATH: &str = "config.json";
const API_KEY_KEY: &str = "api_key";
const API_HOST_KEY: &str = "api_host";
const DEFAULT_API_HOST: &str = "https://api.minimaxi.com";

/// 从 Tauri Store 获取 API Key
pub fn load_api_key(app: &AppHandle) -> Result<String, String> {
    let store = app
        .store(STORE_PATH)
        .map_err(|e| format!("无法打开配置文件: {e}"))?;
    let key = store
        .get(API_KEY_KEY)
        .and_then(|v| v.as_str().map(|s| s.to_string()))
        .ok_or_else(|| "API Key 未设置，请先在设置中配置".to_string())?;
    if key.is_empty() {
        return Err("API Key 不能为空，请先在设置中配置".to_string());
    }
    Ok(key)
}

/// 从 Tauri Store 获取 API Host
pub fn load_api_host(app: &AppHandle) -> String {
    let store = app.store(STORE_PATH).ok();
    store
        .and_then(|s| s.get(API_HOST_KEY))
        .and_then(|v| v.as_str().map(|s| s.to_string()))
        .unwrap_or_else(|| DEFAULT_API_HOST.to_string())
}
