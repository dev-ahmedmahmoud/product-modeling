import { proxy } from 'valtio';

const state = proxy({
  intro: true,
  isRotating: false,
  startControls: false,
  shirtRotationY: 0,
  color: '#EFBD48',
  isLogoTexture: true,
  isFullTexture: false,
  logoDecal: './threejs.png',
  fullDecal: './threejs.png',
  uploadedFiles: [] as { name: string; dataUrl: string; file: File }[],
  selectedFileIndex: null as number | null,
});

export default state;