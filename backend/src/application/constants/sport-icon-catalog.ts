export interface SportIconDefinition {
  key: string;
  label: string;
}

export const SPORT_ICON_CATALOG: readonly SportIconDefinition[] = [
  { key: "football-outline", label: "Futbol" },
  { key: "basketball-outline", label: "Baloncesto" },
  { key: "tennisball-outline", label: "Tenis" },
  { key: "baseball-outline", label: "Beisbol" },
  { key: "american-football-outline", label: "Futbol americano" },
  { key: "barbell-outline", label: "Pesas" },
  { key: "bicycle-outline", label: "Ciclismo" },
  { key: "walk-outline", label: "Running" },
  { key: "water-outline", label: "Natacion" },
  { key: "boat-outline", label: "Remo" },
  { key: "golf-outline", label: "Golf" },
  { key: "medal-outline", label: "Competencia" },
] as const;

export const SPORT_ICON_KEYS = SPORT_ICON_CATALOG.map((icon) => icon.key) as [
  string,
  ...string[],
];

export function isValidSportIconKey(iconKey: string): boolean {
  return SPORT_ICON_KEYS.includes(iconKey);
}
