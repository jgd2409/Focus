import type { AudioSource } from 'expo-audio';

export const SOUND_ASSETS: Record<string, AudioSource> = {
  lluvia: require('../../assets/sounds/lluvia.wav'),
  mar: require('../../assets/sounds/mar.wav'),
  aves: require('../../assets/sounds/aves.wav'),
  'musica-clasica': require('../../assets/sounds/musica-clasica.wav'),
  'ruido-blanco': require('../../assets/sounds/ruido-blanco.wav'),
};
