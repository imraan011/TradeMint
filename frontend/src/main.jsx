import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/jetbrains-mono";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Theme } from "@astryxdesign/core/theme";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./app.css";
import { mintTheme } from "./theme";
import { StoreProvider } from "./store";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Theme theme={mintTheme} mode="light">
      <BrowserRouter>
        <StoreProvider>
          <App />
        </StoreProvider>
      </BrowserRouter>
    </Theme>
  </StrictMode>,
);
