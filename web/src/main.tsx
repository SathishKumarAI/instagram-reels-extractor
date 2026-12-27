import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { initTheme } from "./lib/theme";

initTheme(); // apply saved theme before first paint (no flash)

// Sample mode: invented reels answer /api/ in the browser (lib/sample/). `vite build`
// sets DEV to false, so this branch and the sample chunk are dropped from prod.
const ready = import.meta.env.DEV && import.meta.env.VITE_SAMPLE === "1"
  ? import("./lib/sample/shim").then((m) => m.installSample())
  : Promise.resolve();

ready.then(() => ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
));
