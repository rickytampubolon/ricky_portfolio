import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { reloadOnStaleChunks } from "./lib/staleChunks";
import "./index.css";

reloadOnStaleChunks();

// The home page HTML is rendered at build time. On the home page, attach to it
// (hydrate) instead of rebuilding it; any other path renders fresh.
const root = document.getElementById("root")!;
if (root.hasChildNodes() && window.location.pathname === "/") {
  hydrateRoot(root, <App />);
} else {
  root.textContent = "";
  createRoot(root).render(<App />);
}
