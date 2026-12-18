import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { preloadScriptPath, projectRoot, rendererPagePath } from '../src/main/projectPaths';

// Lê o src do <script> da página, que aponta para o renderer compilado em out/.
function readRendererScriptPath(): string {
  const pageHtml = fs.readFileSync(rendererPagePath, 'utf8');
  const scriptMatch = pageHtml.match(/<script src="([^"]+)"/);
  assert.ok(scriptMatch, `esperava uma tag <script src="..."> em ${rendererPagePath}`);
  return path.resolve(path.dirname(rendererPagePath), scriptMatch[1]);
}

describe('caminhos do código compilado', () => {
  it('projectRoot aponta para a raiz do projeto', () => {
    assert.ok(fs.existsSync(path.join(projectRoot, 'package.json')), `sem package.json em ${projectRoot}`);
    assert.ok(fs.existsSync(path.join(projectRoot, 'pets')), `sem pasta pets em ${projectRoot}`);
  });

  it('a página da janela existe', () => {
    assert.ok(fs.existsSync(rendererPagePath), `esperava o arquivo ${rendererPagePath}`);
  });

  it('o preload compilado existe', () => {
    assert.ok(fs.existsSync(preloadScriptPath), `esperava o arquivo ${preloadScriptPath}`);
  });

  it('o script que a página carrega existe', () => {
    const rendererScriptPath = readRendererScriptPath();
    assert.ok(fs.existsSync(rendererScriptPath), `esperava o arquivo ${rendererScriptPath}`);
  });
});
