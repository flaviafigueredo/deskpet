import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { drawTrayIconBitmap } from '../src/main/trayIconBitmap';

const iconSize = 32;

function readPixel(pixels: Buffer, x: number, y: number): number[] {
  const offset = (y * iconSize + x) * 4;
  return [...pixels.subarray(offset, offset + 4)];
}

describe('drawTrayIconBitmap', () => {
  const pixels = drawTrayIconBitmap(iconSize);

  it('gera 4 bytes por pixel', () => {
    assert.equal(pixels.length, iconSize * iconSize * 4);
  });

  it('pinta o centro de rosa e opaco', () => {
    assert.deepEqual(readPixel(pixels, 16, 16), [190, 150, 255, 255]);
  });

  it('deixa os cantos transparentes', () => {
    assert.deepEqual(readPixel(pixels, 0, 0), [0, 0, 0, 0]);
    assert.deepEqual(readPixel(pixels, iconSize - 1, iconSize - 1), [0, 0, 0, 0]);
  });
});
