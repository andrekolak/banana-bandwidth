export const dictionaries = {
  en: () => import('@/dictionaries/en.json').then((m) => m.default),
  mn: () => import('@/dictionaries/mn.json').then((m) => m.default),
} as const;

export type Locale = keyof typeof dictionaries;

export async function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}
