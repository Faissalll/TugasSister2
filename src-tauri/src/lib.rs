use serde::{Deserialize, Serialize};
use tauri::{Emitter, Manager};
use tokio::time::{sleep, Duration};

#[derive(Clone, Serialize, Deserialize)]
struct SimulationEvent {
    timestamp: String,
    message: String,
    event_type: String,
}

// --- REQUEST-RESPONSE SIMULATION ---
#[tauri::command]
async fn simulate_request_response(app: tauri::AppHandle) -> Result<String, String> {
    if let Some(window) = app.get_webview_window("main") {
        emit_event(&window, "=== SIMULASI REQUEST-RESPONSE DIMULAI ===", "start");
        sleep(Duration::from_millis(500)).await;
        
        emit_event(&window, "Client: Menyiapkan data...", "client");
        sleep(Duration::from_millis(500)).await;
        
        emit_event(&window, "Client -> [REQ] -> Server", "request");
        for i in 0..5 {
            emit_event(&window, &format!(">> [{}]", i+1), "arrow");
            sleep(Duration::from_millis(200)).await;
        }
        
        emit_event(&window, "Server: Menerima request, mulai memproses...", "server");
        sleep(Duration::from_secs(2)).await;
        
        emit_event(&window, "Server -> [RES] -> Client", "response");
        for i in 0..5 {
            emit_event(&window, &format!("<< [{}]", i+1), "arrow");
            sleep(Duration::from_millis(200)).await;
        }
        
        emit_event(&window, "Client: Response diterima! Selesai.", "complete");
    }
    
    Ok("Request-Response simulation complete!".to_string())
}

// --- PUBLISH-SUBSCRIBE SIMULATION ---
#[tauri::command]
async fn simulate_pub_sub(app: tauri::AppHandle) -> Result<String, String> {
    if let Some(window) = app.get_webview_window("main") {
        emit_event(&window, "=== SIMULASI PUBLISH-SUBSCRIBE DIMULAI ===", "start");
        
        emit_event(&window, "Broker: Menunggu pesan dari Publisher...", "broker");
        sleep(Duration::from_millis(800)).await;
        
        emit_event(&window, "Publisher: Mengirim pesan 'Update_Suhu' ke topik 'Sensor'", "publisher");
        sleep(Duration::from_millis(500)).await;
        
        emit_event(&window, "Broker: Pesan diterima! Memancarkan ke semua Subscriber...", "broker");
        sleep(Duration::from_millis(300)).await;
        
        emit_event(&window, "Subscriber 1: Menerima 'Update_Suhu' (Log Tersimpan)", "subscriber1");
        sleep(Duration::from_millis(500)).await;
        
        emit_event(&window, "Subscriber 2: Menerima 'Update_Suhu' (Lampu Menyala!)", "subscriber2");
        sleep(Duration::from_millis(500)).await;
        
        emit_event(&window, "Pub-Sub: Semua subscriber terupdate secara asinkron.", "complete");
    }
    
    Ok("Pub-Sub simulation complete!".to_string())
}

fn emit_event<R: tauri::Runtime>(window: &impl Emitter<R>, message: &str, event_type: &str) {
    let event = SimulationEvent {
        timestamp: chrono::Local::now().format("%H:%M:%S%.3f").to_string(),
        message: message.to_string(),
        event_type: event_type.to_string(),
    };
    let _ = window.emit("simulation_event", &event);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            simulate_request_response,
            simulate_pub_sub
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
