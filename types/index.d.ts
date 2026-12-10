export type Lang = 'es' | 'en'

export type Detail = 'summary' | 'full'

export type Row = { name: string; tokens: number }

export type Category = Row & { kind: 'used' | 'free' | 'buffer' | 'deferred' }

/** One model's tokens this session, and what they cost in USD at the table's prices. */
export type ModelSpend = {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  usd: number
  /** False once a step of a model missing from the price table was added. */
  isPriced: boolean
}

/** Per-model spend, tied to the session it counts (`$.session.usage().startedAt`). */
export type Spend = { startedAt: number | null; models: Record<string, ModelSpend> }

/** A memory file: `name` is its short path, `origin` where it loaded from (`Project`, `User`…). */
export type MemoryRow = Row & { origin: string }

export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

/** How long a prompt-cache write lives: five minutes or one hour. */
export type CacheTtl = '5m' | '1h'

/**
 * The main loop's last request as the cache sees it: when it left and how long
 * its cache lives. No `ttl` when the lifetime is unknown (a write the provider
 * did not name, or reads before any write was seen).
 */
export type CacheMark = {
  at: number
  ttl?: CacheTtl
  /** The transcript the mark belongs to, so a /clear does not inherit it. */
  session?: string
}

/** One reading of the context window, as the pane draws it. */
export type Snapshot = {
  at: number
  detail: Detail
  /** The window the session fills: the compaction window when smaller than the model's. */
  window: number
  /** The model's own window, present only when the compaction window is smaller. */
  modelWindow?: number
  /** Where the smaller compaction window came from (`settings`, `env`…), as the engine reports it. */
  windowSource?: string
  tokens?: number
  percent?: number
  categories: Category[]
  memory: MemoryRow[]
  skills: Row[]
  /** The skill listing's tokens in all, overhead included. */
  skillsTokens?: number
  agents: Row[]
  mcp: Row[]
  limits: Limit[]
  costUsd?: number
  autoCompactAt?: number
}

declare module 'claude-code' {
  interface PluginState {
    'context-meter': {
      snapshot: Shaped<Snapshot | null>
      isWarned: boolean
      isPlaced: boolean
      isBusy: boolean
      isOpen: boolean
      sections: Record<string, boolean>
      spend: Shaped<Spend>
      cache: Shaped<CacheMark | null>
    }
  }
}
