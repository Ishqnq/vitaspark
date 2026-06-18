/**
 * On-device local store (§ Prompt PART 3) — a small repository layer for the
 * user's own content: journal entries, mood check-ins, manual activity sessions,
 * and local app preferences.
 *
 * PRIVACY (non-negotiable): everything here is RAW wellness/personal data. It
 * STAYS ON THIS DEVICE and is NEVER synced to any server and NEVER enters the
 * entitlements ledger. There are zero network calls in this module by design.
 *
 * STORAGE ENGINE: backed by AsyncStorage today (already in the dev client, so no
 * native rebuild is needed). The API is intentionally a thin async repository so
 * it can be swapped to `expo-sqlite` later (e.g. during the Health Connect
 * rebuild) with ZERO screen/hook changes — only this file changes. Methods are
 * `async` and return plain objects exactly as a SQL-backed version would.
 *
 * Each collection is persisted under its own key as a JSON array, newest-first.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MoodValue = 'low' | 'okay' | 'good';

export interface JournalEntry {
  id: string;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms
  text: string;
}

export interface MoodEntry {
  id: string;
  createdAt: number; // epoch ms
  mood: MoodValue;
}

export interface ActivitySession {
  id: string;
  startedAt: number; // epoch ms
  endedAt: number; // epoch ms
  durationSec: number;
}

export interface LocalPrefs {
  units: 'metric' | 'imperial';
  notifications: boolean;
}

const KEYS = {
  journal: 'vitaspark.local.journal.v1',
  mood: 'vitaspark.local.mood.v1',
  sessions: 'vitaspark.local.sessions.v1',
  prefs: 'vitaspark.local.prefs.v1',
} as const;

const DEFAULT_PREFS: LocalPrefs = { units: 'metric', notifications: true };

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function readArray<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeArray<T>(key: string, items: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* best-effort; on-device only */
  }
}

// ─────────────────────────────── Journal ───────────────────────────────
export const journalStore = {
  async list(): Promise<JournalEntry[]> {
    return readArray<JournalEntry>(KEYS.journal);
  },
  async add(text: string): Promise<JournalEntry> {
    const now = Date.now();
    const entry: JournalEntry = { id: uid('j'), createdAt: now, updatedAt: now, text: text.trim() };
    const all = await readArray<JournalEntry>(KEYS.journal);
    await writeArray(KEYS.journal, [entry, ...all]);
    return entry;
  },
  async update(id: string, text: string): Promise<void> {
    const all = await readArray<JournalEntry>(KEYS.journal);
    await writeArray(
      KEYS.journal,
      all.map((e) => (e.id === id ? { ...e, text: text.trim(), updatedAt: Date.now() } : e))
    );
  },
  async remove(id: string): Promise<void> {
    const all = await readArray<JournalEntry>(KEYS.journal);
    await writeArray(
      KEYS.journal,
      all.filter((e) => e.id !== id)
    );
  },
};

// ──────────────────────────────── Mood ─────────────────────────────────
export const moodStore = {
  async list(): Promise<MoodEntry[]> {
    return readArray<MoodEntry>(KEYS.mood);
  },
  async add(mood: MoodValue): Promise<MoodEntry> {
    const entry: MoodEntry = { id: uid('m'), createdAt: Date.now(), mood };
    const all = await readArray<MoodEntry>(KEYS.mood);
    await writeArray(KEYS.mood, [entry, ...all].slice(0, 365));
    return entry;
  },
};

// ────────────────────────── Activity sessions ──────────────────────────
export const sessionStore = {
  async list(): Promise<ActivitySession[]> {
    return readArray<ActivitySession>(KEYS.sessions);
  },
  async add(session: Omit<ActivitySession, 'id'>): Promise<ActivitySession> {
    const entry: ActivitySession = { id: uid('s'), ...session };
    const all = await readArray<ActivitySession>(KEYS.sessions);
    await writeArray(KEYS.sessions, [entry, ...all].slice(0, 200));
    return entry;
  },
};

// ─────────────────────────── Local preferences ─────────────────────────
export const prefsStore = {
  async get(): Promise<LocalPrefs> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.prefs);
      if (!raw) return { ...DEFAULT_PREFS };
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  },
  async set(patch: Partial<LocalPrefs>): Promise<LocalPrefs> {
    const current = await this.get();
    const next = { ...current, ...patch };
    try {
      await AsyncStorage.setItem(KEYS.prefs, JSON.stringify(next));
    } catch {
      /* best-effort; on-device only */
    }
    return next;
  },
};
