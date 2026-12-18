import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadPet } from '../src/main/petLoader';

const validConfig: PetConfig = {
  name: 'Teste',
  size: { width: 40, height: 50 },
  images: { idle: ['images/idle.svg'], happy: ['images/happy.svg'] },
  imageDescription: 'Bichinho de teste'
};

let petsFolder: string;

function writePet(petType: string, configText: string, imageNames: string[] = ['idle.svg', 'happy.svg']): void {
  const imagesFolder = path.join(petsFolder, petType, 'images');
  fs.mkdirSync(imagesFolder, { recursive: true });
  fs.writeFileSync(path.join(petsFolder, petType, 'pet.json'), configText);
  for (const imageName of imageNames) {
    fs.writeFileSync(path.join(imagesFolder, imageName), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  }
}

// Recebe unknown porque alguns testes gravam de propósito um pet.json incompleto.
function writePetConfig(petType: string, config: unknown): void {
  writePet(petType, JSON.stringify(config));
}

describe('loadPet', () => {
  before(() => {
    petsFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-pet-test-'));
  });

  after(() => {
    fs.rmSync(petsFolder, { recursive: true, force: true });
  });

  it('carrega um bichinho válido e transforma as imagens em URLs de arquivo', () => {
    writePetConfig('valid', validConfig);
    const pet = loadPet('valid', petsFolder);

    assert.equal(pet.name, 'Teste');
    assert.deepEqual(pet.size, { width: 40, height: 50 });
    assert.match(pet.images.idle[0], /^file:\/\/.*\/valid\/images\/idle\.svg$/);
    assert.match(pet.images.happy[0], /^file:\/\/.*\/valid\/images\/happy\.svg$/);
  });

  it('dá erro claro quando o bichinho não existe', () => {
    assert.throws(() => loadPet('missing', petsFolder), /Pet "missing" não encontrado/);
  });

  it('recusa um tipo de bichinho que sai da pasta pets', () => {
    assert.throws(() => loadPet('../outside', petsFolder), /Tipo de bichinho inválido/);
  });

  it('dá erro com o nome do arquivo quando o JSON é inválido', () => {
    writePet('brokenJson', '{ "name": ');
    assert.throws(() => loadPet('brokenJson', petsFolder), /pet\.json não é um JSON válido/);
  });

  for (const animationName of ['idle', 'happy']) {
    it(`dá erro quando falta a animação obrigatória ${animationName}`, () => {
      const images: Record<string, string[]> = { ...validConfig.images };
      delete images[animationName];
      writePetConfig(`without-${animationName}`, { ...validConfig, images });

      assert.throws(
        () => loadPet(`without-${animationName}`, petsFolder),
        new RegExp(`falta a animação obrigatória "images\\.${animationName}"`)
      );
    });
  }

  it('dá erro quando uma animação é uma lista vazia', () => {
    writePetConfig('emptyAnimation', { ...validConfig, images: { ...validConfig.images, walk: [] } });
    assert.throws(() => loadPet('emptyAnimation', petsFolder), /"images\.walk" precisa ser uma lista/);
  });

  it('dá erro quando o tamanho não é um número positivo', () => {
    writePetConfig('badSize', { ...validConfig, size: { width: 0, height: 50 } });
    assert.throws(() => loadPet('badSize', petsFolder), /"size\.width" precisa ser um número maior que zero, mas veio 0/);
  });

  it('dá erro quando falta o texto alternativo da imagem', () => {
    const { imageDescription, ...configWithoutDescription } = validConfig;
    writePetConfig('noDescription', configWithoutDescription);
    assert.throws(() => loadPet('noDescription', petsFolder), /"imageDescription" precisa ser um texto, mas veio nada/);
  });

  it('dá erro quando uma imagem citada não existe', () => {
    writePetConfig('missingImage', { ...validConfig, images: { ...validConfig.images, walk: ['images/walk.svg'] } });
    assert.throws(() => loadPet('missingImage', petsFolder), /a imagem "images\/walk\.svg" não existe/);
  });

  it('recusa imagem fora da pasta do bichinho', () => {
    writePetConfig('escapingImage', { ...validConfig, images: { ...validConfig.images, idle: ['../valid/images/idle.svg'] } });
    assert.throws(() => loadPet('escapingImage', petsFolder), /precisa ficar dentro da pasta/);
  });
});
