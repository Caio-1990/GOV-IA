import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { addError } from "./lib/errorLog";

// Captura erros globais para exibir em Configurações > Logs do sistema
window.onerror = (message, source, lineno, colno, error) => {
  addError({
    type: "error",
    message: typeof message === "string" ? message : String(message),
    detail: error?.stack ?? `${source ?? ""}:${lineno}:${colno}`,
  });
};

window.onunhandledrejection = (event) => {
  const reason = event.reason;
  const message = reason?.message ?? String(reason);
  const detail = reason?.stack;
  addError({
    type: "unhandledrejection",
    message: message.slice(0, 500),
    detail: detail?.slice(0, 2000),
  });
};

// Redireciona link de "Redefinir senha" para a página correta (evita que vá para /assistentes)
const hash = window.location.hash;
const path = window.location.pathname;
if (hash?.includes("type=recovery") && !path.includes("/redefinir-senha")) {
  window.location.replace(`/redefinir-senha${hash}`);
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
