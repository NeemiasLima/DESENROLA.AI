import { createRoot } from "react-dom/client";
import "./estilos/base.css";
import "./estilos/secoes.css";
import "./estilos/camadas.css";
import { App } from "./App";

createRoot(document.getElementById("raiz")!).render(<App />);
