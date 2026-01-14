import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Wait for MetaMask to inject window.ethereum
function waitForMetaMask() {
  return new Promise((resolve) => {
    if (window.ethereum) {
      console.log('✅ MetaMask detected immediately');
      resolve();
      return;
    }
    
    // Check every 100ms for up to 5 seconds
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds total
    
    const interval = setInterval(() => {
      attempts++;
      console.log(`Waiting for MetaMask... attempt ${attempts}`);
      
      if (window.ethereum) {
        console.log('✅ MetaMask injected successfully');
        clearInterval(interval);
        resolve();
      } else if (attempts >= maxAttempts) {
        console.warn('⚠️ MetaMask not detected after 5 seconds, continuing anyway...');
        clearInterval(interval);
        resolve();
      }
    }, 100);
  });
}

// Wait for MetaMask before rendering
waitForMetaMask().then(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});