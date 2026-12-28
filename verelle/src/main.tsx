import { createRoot } from "react-dom/client";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-500.css";
import "./estilos/base.css";
import "./estilos/secoes.css";
import "./estilos/camadas.css";
import { App } from "./App";

createRoot(document.getElementById("raiz")!).render(<App />);
