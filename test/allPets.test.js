const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { loadPet, defaultPetsFolder } = require('../src/main/petLoader');

const petTypes = fs
  .readdirSync(defaultPetsFolder, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe('bichinhos da pasta pets', () => {
  it('tem pelo menos um bichinho', () => {
    assert.ok(petTypes.length > 0, `nenhuma pasta encontrada em ${defaultPetsFolder}`);
  });

  for (const petType of petTypes) {
    it(`"${petType}" tem um pet.json completo e todas as imagens existem`, () => {
      assert.doesNotThrow(() => loadPet(petType));
    });
  }
});
