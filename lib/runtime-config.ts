/**
 * Ephemeral runtime config store (per-instance, in-memory).
 * For multi-instance consistency, back with Firestore/Redis later.
 */
type Config = { seed: string; entropy: number; length: number };

const globalAny = globalThis as unknown as { __BANANA_CFG__?: Config };

const defaults: Config = {
  seed: process.env.SEED || '22',
  entropy: Number(process.env.ENTROPY ?? 0.3),
  length: Number(process.env.LENGTH ?? 220),
};

export function getConfig(): Config {
  if (!globalAny.__BANANA_CFG__) {
    globalAny.__BANANA_CFG__ = { ...defaults };
  }
  return globalAny.__BANANA_CFG__!;
}

export function setConfig(patch: Partial<Config>): Config {
  const cfg = getConfig();
  if (typeof patch.seed === 'string') cfg.seed = patch.seed.slice(0, 64);
  if (typeof patch.entropy === 'number') cfg.entropy = Math.max(0, Math.min(1, patch.entropy));
  if (typeof patch.length === 'number') cfg.length = Math.max(32, Math.min(2000, Math.floor(patch.length)));
  return cfg;
}
