use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use super::{STORE_PATH, API_KEY_KEY, API_HOST_KEY, DEFAULT_API_HOST};

#[tauri::command]
pub async fn get_api_key(app: AppHandle) -> Result<String, String> {
    let store = app
        .store(STORE_PATH)
        .map_err(|e| format!("无法打开配置文件: {e}"))?;
    Ok(store
        .get(API_KEY_KEY)
        .and_then(|v| v.as_str().map(|s| s.to_string()))
        .unwrap_or_default())
}

#[tauri::command]
pub async fn set_api_key(app: AppHandle, key: String) -> Result<(), String> {
    let store = app
        .store(STORE_PATH)
        .map_err(|e| format!("无法打开配置文件: {e}"))?;
    store.set(API_KEY_KEY, serde_json::Value::String(key));
    store.save().map_err(|e| format!("保存失败: {e}"))?;
    Ok(())
}

#[tauri::command]
pub async fn get_api_host(app: AppHandle) -> Result<String, String> {
    let store = app
        .store(STORE_PATH)
        .map_err(|e| format!("无法打开配置文件: {e}"))?;
    Ok(store
        .get(API_HOST_KEY)
        .and_then(|v| v.as_str().map(|s| s.to_string()))
        .unwrap_or_else(|| DEFAULT_API_HOST.to_string()))
}

#[tauri::command]
pub async fn set_api_host(app: AppHandle, host: String) -> Result<(), String> {
    let store = app
        .store(STORE_PATH)
        .map_err(|e| format!("无法打开配置文件: {e}"))?;
    store.set(API_HOST_KEY, serde_json::Value::String(host));
    store.save().map_err(|e| format!("保存失败: {e}"))?;
    Ok(())
}
