mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            // App settings
            commands::settings::get_api_key,
            commands::settings::set_api_key,
            commands::settings::get_api_host,
            commands::settings::set_api_host,
            // Music
            commands::music::generate_lyrics,
            commands::music::generate_music,
            commands::music::preprocess_cover,
            // Files
            commands::files::upload_file,
            commands::files::list_files,
            commands::files::retrieve_file,
            commands::files::retrieve_file_content,
            commands::files::delete_file,
            // Voice
            commands::voice::clone_voice,
            commands::voice::design_voice,
            commands::voice::list_voices,
            commands::voice::delete_voice,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
