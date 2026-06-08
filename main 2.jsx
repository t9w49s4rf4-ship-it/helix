import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { InstallBanner } from "./InstallPrompt.jsx";

// Global animations needed by InstallBanner
const globalStyles = document.createElement("style");
globalStyles.textContent = `
  @keyframes slideUp {
    from { opacity: 0; transform: translateX(-50%) translateY(16px); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0); }
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-4px); }
  }
`;
document.head.appendChild(globalStyles);

function Root() {
  return (
    <>
      <App />
      <InstallBanner />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
