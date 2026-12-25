import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && import.meta.env.MODE !== "single" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
