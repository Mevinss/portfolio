import { createRoot } from "react-dom/client";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/manrope";
import App from "./App.jsx";
import { initialMotion } from "./fx.js";
import "./styles.css";
document.documentElement.dataset.motion = initialMotion() ? "on" : "off";
createRoot(document.getElementById("root")).render(<App />);
