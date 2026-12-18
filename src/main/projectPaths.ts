import path from 'node:path';

// O código compilado roda em out/src/main, então a raiz do projeto fica três pastas acima.
export const projectRoot = path.join(__dirname, '..', '..', '..');

// O tsc só gera .js, então a página e o CSS continuam sendo lidos de src/renderer.
export const rendererPagePath = path.join(projectRoot, 'src', 'renderer', 'index.html');

export const preloadScriptPath = path.join(projectRoot, 'out', 'src', 'preload', 'preload.js');
