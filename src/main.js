let outputEl;
let statusEl;
let btnReqRes;
let btnPubSub;
let btnClear;
let simRunning = false;

function addOutput(message, eventType = "default") {
  if (!outputEl) {
    console.error("Output element not initialized!");
    return;
  }
  const line = document.createElement("div");
  line.className = `output-line ${eventType}`;
  line.textContent = message;
  outputEl.appendChild(line);
  outputEl.scrollTop = outputEl.scrollHeight;
  console.log(`[${eventType}] ${message}`);
}

function clearOutput() {
  if (outputEl) {
    outputEl.innerHTML = "";
  }
}

async function startSimulation(commandName) {
  if (simRunning) return;
  simRunning = true;
  console.log("Starting simulation:", commandName);
  
  statusEl.textContent = "Running";
  statusEl.classList.add("running");
  
  try {
    console.log("Invoking Tauri command:", commandName);
    const result = await window.__TAURI__.core.invoke(commandName);
    console.log("Command completed:", result);
  } catch (error) {
    console.error("Command invocation error:", error);
    addOutput(`ERROR: ${error}`, "error");
  } finally {
    simRunning = false;
    statusEl.textContent = "Ready";
    statusEl.classList.remove("running");
  }
}

async function initApp() {
  try {
    console.log("=== INITIALIZING APP ===");
    
    // Get DOM elements
    outputEl = document.querySelector("#output");
    statusEl = document.querySelector("#status");
    btnReqRes = document.querySelector("#btn-req-res");
    btnPubSub = document.querySelector("#btn-pub-sub");
    btnClear = document.querySelector("#btn-clear");
    
    console.log("Elements found:", {
      output: !!outputEl,
      status: !!statusEl,
      btnReqRes: !!btnReqRes,
      btnPubSub: !!btnPubSub,
      btnClear: !!btnClear
    });
    
    if (!outputEl || !statusEl) {
      throw new Error("Critical elements not found in DOM!");
    }
    
    // Setup event listener FIRST
    console.log("Setting up event listener...");
    try {
      await window.__TAURI__.event.listen("simulation_event", (event) => {
        console.log("Event received from Rust:", event);
        if (event.payload) {
          const { message, event_type, timestamp } = event.payload;
          const displayMessage = `[${timestamp}] ${message}`;
          addOutput(displayMessage, event_type);
        }
      });
      console.log("Event listener registered!");
    } catch (err) {
      console.error("Failed to register event listener:", err);
      addOutput(`ERROR: Could not register event listener - ${err}`, "error");
    }
    
    // Attach button listeners
    if (btnReqRes) {
      btnReqRes.addEventListener("click", () => {
        console.log("REQUEST-RESPONSE clicked");
        startSimulation("simulate_request_response");
      });
      console.log("Request-Response button ready");
    }
    
    if (btnPubSub) {
      btnPubSub.addEventListener("click", () => {
        console.log("PUBLISH-SUBSCRIBE clicked");
        startSimulation("simulate_pub_sub");
      });
      console.log("Publish-Subscribe button ready");
    }
    
    if (btnClear) {
      btnClear.addEventListener("click", () => {
        console.log("CLEAR clicked");
        clearOutput();
      });
      console.log("Clear button ready");
    }
    
    // Show startup message
    addOutput("Aplikasi siap! Klik tombol untuk memulai simulasi.", "start");
    console.log("=== INITIALIZATION COMPLETE ===");
    
  } catch (err) {
    console.error("Initialization error:", err);
    if (outputEl) {
      addOutput(`INIT ERROR: ${err.message}`, "error");
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  // DOM already loaded
  initApp();
}
