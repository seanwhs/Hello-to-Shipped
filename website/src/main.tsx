import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import "@/index.css";

// REQUIRED deployment contract: the router must derive its basename from
// import.meta.env.BASE_URL so the SPA works at "/" (dev) and under
// "/<repo>/" (GitHub Pages, where VITE_BASE is injected by CI).
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
