import blackCatImg from '../assets/images/sample_black_cat_1798599798373.jpg';
import barnOwlImg from '../assets/images/sample_barn_owl_1798599799425.jpg';
import astronautHelmetImg from '../assets/images/sample_astronaut_helmet_1798599798784.jpg';
import moonMothImg from '../assets/images/sample_skull_botanical_1798599798594.jpg';
import {
  ConversionSettings,
  MoonGrid,
  parseFlatEmojiArt,
} from '../lib/moonEngine';

export const CLASSIC_CAT_COLS = 13;
export const CLASSIC_CAT_RAW =
  '🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌒🌕🌖🌒🌕🌕🌕🌕🌕🌕🌕🌕🌖🌑🌓🌑🌑🌕🌕🌕🌕🌕🌕🌕🌕🌗🌑🌑🌑🌑🌔🌕🌕🌕🌕🌕🌕🌕🌘🌙🌑🌙🌑🌔🌕🌕🌕🌕🌕🌕🌕🌖🌑🌑🌑🌑🌕🌕🌑🌕🌕🌕🌕🌕🌕🌘🌑🌑🌔🌕🌕🌑🌕🌕🌕🌕🌕🌕🌘🌑🌑🌑🌔🌖🌑🌕🌕🌕🌕🌕🌕🌑🌑🌑🌑🌒🌑🌒🌕🌕🌕🌕🌕🌕🌑🌑🌑🌑🌑🌒🌕🌕🌕';

export const CLASSIC_CAT_GRID: MoonGrid = parseFlatEmojiArt(
  CLASSIC_CAT_RAW,
  CLASSIC_CAT_COLS
);

export interface SamplePreset {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  settings: ConversionSettings;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'cat',
    title: 'Black Cat Silhouette',
    subtitle: 'Bright ground · 16 cols',
    src: blackCatImg,
    alt: 'Minimalist high-contrast photograph of a sitting black cat with bright eyes on a pale background',
    settings: {
      cols: 16,
      rows: 16,
      lockAspect: true,
      mode: 'directional',
      palette: 'full',
      brightness: 0,
      contrast: 45,
      edgeSharpness: 88,
      invert: false,
      fit: 'cover',
      useCrescentAccent: true,
      accentThreshold: 62,
    },
  },
  {
    id: 'owl',
    title: 'Barn Owl Portrait',
    subtitle: 'Dark ground · 20 cols',
    src: barnOwlImg,
    alt: 'High-contrast monochrome studio portrait of a barn owl on a dark background',
    settings: {
      cols: 20,
      rows: 20,
      lockAspect: true,
      mode: 'directional',
      palette: 'full',
      brightness: -4,
      contrast: 32,
      edgeSharpness: 82,
      invert: false,
      fit: 'cover',
      useCrescentAccent: false,
      accentThreshold: 55,
    },
  },
  {
    id: 'helmet',
    title: 'Crescent Visor',
    subtitle: 'Geometric · 18 cols',
    src: astronautHelmetImg,
    alt: 'Monochrome vintage space helmet with a bright crescent reflection on the dark visor',
    settings: {
      cols: 18,
      rows: 18,
      lockAspect: true,
      mode: 'directional',
      palette: 'full',
      brightness: 2,
      contrast: 42,
      edgeSharpness: 92,
      invert: false,
      fit: 'cover',
      useCrescentAccent: false,
      accentThreshold: 50,
    },
  },
  {
    id: 'moth',
    title: 'Luna Moth Specimen',
    subtitle: 'Symmetrical · 20 cols',
    src: moonMothImg,
    alt: 'High-contrast symmetrical dark crescent moon moth on a clean alabaster backdrop',
    settings: {
      cols: 20,
      rows: 20,
      lockAspect: true,
      mode: 'directional',
      palette: 'full',
      brightness: -6,
      contrast: 40,
      edgeSharpness: 90,
      invert: false,
      fit: 'cover',
      useCrescentAccent: false,
      accentThreshold: 55,
    },
  },
];
