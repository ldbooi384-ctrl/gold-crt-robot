
const API_BASE = "";

let accountMode = "demo";
let scanning = false;

const $ = id => document.getElementById(id);

// Demo / Live selection
document.querySelectorAll("[data-account]").forEach(button => {
  button.addEventListener("click", () => {
    accountMode = button.dataset.account;

    document.querySelectorAll("[data-account]")
      .forEach(b => b.classList.toggle("selected", b === button));

    $("modeLabel").textContent = accountMode.toUpperCase();
  });
});

// Check backend
$("connect").addEventListener("click", async () => {
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    const data = await response.json();

    $("status").textContent = data.ok
      ? "BACKEND ONLINE"
      : "BACKEND ERROR";

    $("robotMessage").textContent =
      "Backend online. Broker connection still requires its integration.";
  } catch (error) {
    $("status").textContent = "OFFLINE";
    $("robotMessage").textContent =
      "Backend unavailable. Please start the server.";
  }
});

// Start scanner
$("start").addEventListener("click", () => {
  scanning = true;

  $("robotMessage").textContent =
    "Scanner started. Waiting for market data. No trades will be executed.";
});

// Stop scanner
$("stop").addEventListener("click", () => {
  scanning = false;

  $("robotMessage").textContent =
    "Scanner stopped.";
});

// CRT analysis
$("analyse").addEventListener("click", async () => {
  try {
    const response = await fetch(`${API_BASE}/api/sample-signal`);
    const data = await response.json();

    $("signal").textContent =
      `${data.signal}: ${data.reason}`;
  } catch (error) {
    $("signal").textContent =
      "Backend unavailable.";
  }
});

// Installable app support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .catch(console.error);
  });
}
