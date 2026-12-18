import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { projectRoot } from '../src/main/projectPaths';

const rendererScriptPath = path.join(projectRoot, 'out', 'src', 'renderer', 'renderer.js');

// A página carrega o renderer como script comum, sem módulos: exports, require, import ou export quebram a página.
describe('renderer compilado', () => {
  const rendererScript = fs.readFileSync(rendererScriptPath, 'utf8');

  it('não usa exports', () => {
    assert.doesNotMatch(rendererScript, /\bexports\b/);
  });

  it('não usa require', () => {
    assert.doesNotMatch(rendererScript, /\brequire\s*\(/);
  });

  it('não tem import nem export no início de uma linha', () => {
    assert.doesNotMatch(rendererScript, /^\s*(import|export)\s/m);
  });
});
