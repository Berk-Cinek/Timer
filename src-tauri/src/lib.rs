// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use serde::Serialize;

#[derive(Serialize)]
struct GreetResponse {
    message: String,
    returned_name: String,
}

#[tauri::command]
fn greet(name: &str) -> GreetResponse {
    GreetResponse {
        message: format!("Hello, {}! Welcome to the timer app!", name),
        returned_name: name.to_string(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
