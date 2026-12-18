import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validatePetConfig } from '../src/main/petConfigValidator';

const configPath = 'pets/teste/pet.json';

const validConfig: PetConfig = {
  name: 'Teste',
  size: { width: 40, height: 50 },
  images: { idle: ['images/idle.svg'], happy: ['images/happy.svg'] },
  imageDescription: 'Bichinho de teste'
};

describe('validatePetConfig', () => {
  it('aceita uma configuração completa', () => {
    assert.doesNotThrow(() => validatePetConfig(validConfig, configPath));
  });

  it('recusa um arquivo que não é um objeto', () => {
    assert.throws(() => validatePetConfig(null, configPath), /o arquivo precisa conter um objeto JSON, mas veio null/);
    assert.throws(() => validatePetConfig([], configPath), /o arquivo precisa conter um objeto JSON, mas veio \[\]/);
  });

  it('recusa size em texto', () => {
    const config = { ...validConfig, size: '40x50' };
    assert.throws(() => validatePetConfig(config, configPath), /"size" precisa ter "width" e "height", mas veio "40x50"/);
  });

  it('recusa largura em texto', () => {
    const config = { ...validConfig, size: { width: '40', height: 50 } };
    assert.throws(() => validatePetConfig(config, configPath), /"size\.width" precisa ser um número maior que zero, mas veio "40"/);
  });

  it('recusa images em forma de lista', () => {
    const config = { ...validConfig, images: ['images/idle.svg'] };
    assert.throws(() => validatePetConfig(config, configPath), /"images" precisa ter as animações idle e happy/);
  });

  it('recusa name só com espaços', () => {
    const config = { ...validConfig, name: '   ' };
    assert.throws(() => validatePetConfig(config, configPath), /"name" precisa ser um texto, mas veio "   "/);
  });

  it('diz qual arquivo tem o problema', () => {
    const config = { ...validConfig, name: '' };
    assert.throws(() => validatePetConfig(config, configPath), /^Error: pets\/teste\/pet\.json: /);
  });
});
