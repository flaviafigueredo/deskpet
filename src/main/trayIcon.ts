import { nativeImage, type NativeImage } from 'electron';
import { drawTrayIconBitmap } from './trayIconBitmap';

const iconSize = 32;

export function createTrayIcon(): NativeImage {
  return nativeImage.createFromBitmap(drawTrayIconBitmap(iconSize), { width: iconSize, height: iconSize });
}
