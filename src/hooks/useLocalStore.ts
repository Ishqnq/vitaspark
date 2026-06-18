/**
 * React hooks over the on-device local store (§ Prompt PART 3).
 *
 * These load persisted data on mount and keep an in-memory mirror that mutations
 * update immediately, so lists reflect saves right away AND survive app restart
 * (the source of truth is AsyncStorage via `localStore`). Nothing here is synced.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  journalStore,
  moodStore,
  sessionStore,
  prefsStore,
  JournalEntry,
  MoodEntry,
  ActivitySession,
  LocalPrefs,
  MoodValue,
} from '../services/localStore';

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setEntries(await journalStore.list());
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(async (text: string) => {
    const entry = await journalStore.add(text);
    setEntries((prev) => [entry, ...prev]);
    return entry;
  }, []);

  const update = useCallback(async (id: string, text: string) => {
    await journalStore.update(id, text);
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, text: text.trim(), updatedAt: Date.now() } : e)));
  }, []);

  const remove = useCallback(async (id: string) => {
    await journalStore.remove(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { entries, loading, add, update, remove, reload };
}

export function useMoodHistory() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setEntries(await moodStore.list());
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(async (mood: MoodValue) => {
    const entry = await moodStore.add(mood);
    setEntries((prev) => [entry, ...prev]);
    return entry;
  }, []);

  return { entries, loading, add, reload };
}

export function useActivitySessions() {
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setSessions(await sessionStore.list());
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(async (session: Omit<ActivitySession, 'id'>) => {
    const entry = await sessionStore.add(session);
    setSessions((prev) => [entry, ...prev]);
    return entry;
  }, []);

  return { sessions, loading, add, reload };
}

export function useLocalPrefs() {
  const [prefs, setPrefs] = useState<LocalPrefs | null>(null);

  useEffect(() => {
    prefsStore.get().then(setPrefs);
  }, []);

  const setUnits = useCallback(async (units: LocalPrefs['units']) => {
    const next = await prefsStore.set({ units });
    setPrefs(next);
  }, []);

  const setNotifications = useCallback(async (notifications: boolean) => {
    const next = await prefsStore.set({ notifications });
    setPrefs(next);
  }, []);

  return { prefs, setUnits, setNotifications };
}
