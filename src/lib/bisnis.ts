import data from '../data/bisnis.json';
import type { Bisnis } from './types';

export const bisnis = data as Bisnis;

if (bisnis.dummy) {
  console.warn('[bisnis] Masih memakai DATA DUMMY — ganti src/data/bisnis.json');
}
