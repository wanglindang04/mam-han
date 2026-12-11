import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import "@fontsource-variable/nunito";
import "@fontsource/m-plus-rounded-1c/latin-800.css";
import "@fontsource/m-plus-rounded-1c/latin-ext-800.css";
import "@fontsource/m-plus-rounded-1c/vietnamese-800.css";
import "./styles/globals.css";
import "./styles/adventure.css";
import "./styles/academy.css";
import "./styles/account.css";
import "./styles/system.css";
import "./styles/screens/auth.css";
import "./styles/screens/learner.css";
import "./styles/screens/profile.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
