import type { BeveragePreset } from './types';

export const BEVERAGE_PRESETS: BeveragePreset[] = [
  {
    id: 'light-beer',
    name: 'Light beer (12 oz, 4.2%)',
    volumeMl: 355,
    abv: 0.042,
    description: 'Standard lager or pilsner pint equivalent.'
  },
  {
    id: 'wine-glass',
    name: 'Wine (5 oz, 12%)',
    volumeMl: 148,
    abv: 0.12,
    description: 'Typical pour for white or red wine.'
  },
  {
    id: 'classic-cocktail',
    name: 'Cocktail (3 oz, 24%)',
    volumeMl: 89,
    abv: 0.24,
    description: 'Spirit-forward cocktail like a Negroni or Manhattan.'
  },
  {
    id: 'shot',
    name: 'Shot (1.5 oz, 40%)',
    volumeMl: 44,
    abv: 0.4,
    description: 'Single shot of 80-proof liquor.'
  }
];

export const DEFAULT_BEVERAGE_ID = BEVERAGE_PRESETS[0].id;

export function getBeverageById(id: string | undefined): BeveragePreset {
  return BEVERAGE_PRESETS.find((preset) => preset.id === id) ?? BEVERAGE_PRESETS[0];
}
