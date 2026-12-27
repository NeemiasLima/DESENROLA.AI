// Pacote carregado sob demanda: só ele traz o Three.js.
import { criarPalco } from './visual/palco3d.js';
import { criarVisualizador } from './visual/visualizador.js';
window.FioLivre3D = { criarPalco, criarVisualizador };
