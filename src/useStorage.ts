import { useState, useCallback } from 'react';

export const STORAGE_KEY = 'fitness_tracker_tommy_v1';

export interface DayData {
  exercises: Record<string, boolean>;
  weights: Record<string, string>;
  supplements: Record<string, boolean>;
  notes: string;
  workoutDone: boolean;
  cardio: boolean;
  water: boolean;
}

export type StorageData = Record<string, DayData>;

export const EMPTY_DAY: DayData = {
  exercises: {},
  weights: {},
  supplements: {},
  notes: '',
  workoutDone: false,
  cardio: false,
  water: false,
};

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

function isCardioDay(dow: number) { return dow === 5 || dow === 6; }
function isRestDay(dow: number)   { return dow === 0; }

export function isDayCompleted(dateStr: string, day: DayData): boolean {
  const dow = new Date(dateStr + 'T12:00:00').getDay();
  if (isRestDay(dow)) return false;
  return isCardioDay(dow) ? day.cardio : day.workoutDone;
}

function loadData(): StorageData {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'); }
  catch { return {}; }
}

function persistData(data: StorageData): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch { /* quota exceeded, ignore */ }
}

export function useStorage() {
  const [data, setData] = useState<StorageData>(loadData);

  const updateDay = useCallback((date: string, updater: (d: DayData) => DayData) => {
    setData(prev => {
      const next = { ...prev, [date]: updater({ ...(prev[date] ?? EMPTY_DAY) }) };
      persistData(next);
      return next;
    });
  }, []);

  const getDay = useCallback(
    (date: string): DayData => data[date] ?? EMPTY_DAY,
    [data],
  );

  const setExercise = useCallback(
    (date: string, name: string, checked: boolean) =>
      updateDay(date, d => ({ ...d, exercises: { ...d.exercises, [name]: checked } })),
    [updateDay],
  );

  const setWeight = useCallback(
    (date: string, name: string, weight: string) =>
      updateDay(date, d => ({ ...d, weights: { ...d.weights, [name]: weight } })),
    [updateDay],
  );

  const setSupplement = useCallback(
    (date: string, name: string, checked: boolean) =>
      updateDay(date, d => ({ ...d, supplements: { ...d.supplements, [name]: checked } })),
    [updateDay],
  );

  const setNotes = useCallback(
    (date: string, notes: string) => updateDay(date, d => ({ ...d, notes })),
    [updateDay],
  );

  const setWorkoutDone = useCallback(
    (date: string) => updateDay(date, d => ({ ...d, workoutDone: true })),
    [updateDay],
  );

  const setCardioDone = useCallback(
    (date: string) => updateDay(date, d => ({ ...d, cardio: true })),
    [updateDay],
  );

  const setWater = useCallback(
    (date: string, checked: boolean) => updateDay(date, d => ({ ...d, water: checked })),
    [updateDay],
  );

  const getCompletedCount = useCallback((): number => {
    const ym = todayStr().slice(0, 7);
    return Object.entries(data).filter(
      ([date, day]) => date.startsWith(ym) && isDayCompleted(date, day),
    ).length;
  }, [data]);

  const getStreak = useCallback((): number => {
    let streak = 0;
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const ds = toDateStr(today);
    const dow = today.getDay();

    if (!isRestDay(dow) && isDayCompleted(ds, data[ds] ?? EMPTY_DAY)) streak++;

    for (let i = 1; i <= 90; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const s = toDateStr(d);
      const dw = d.getDay();
      if (isRestDay(dw)) continue;
      if (isDayCompleted(s, data[s] ?? EMPTY_DAY)) { streak++; } else { break; }
    }
    return streak;
  }, [data]);

  const getLast7Days = useCallback(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      const ds = toDateStr(d);
      const dow = d.getDay();
      const day = data[ds] ?? EMPTY_DAY;
      const isPast = i < 6;
      let status: 'done' | 'missed' | 'rest' | 'pending';
      if (isRestDay(dow)) { status = 'rest'; }
      else if (isDayCompleted(ds, day)) { status = 'done'; }
      else if (isPast) { status = 'missed'; }
      else { status = 'pending'; }
      return { date: ds, dow, status, isToday: i === 6 };
    });
  }, [data]);

  return {
    data,
    getDay,
    setExercise,
    setWeight,
    setSupplement,
    setNotes,
    setWorkoutDone,
    setCardioDone,
    setWater,
    getCompletedCount,
    getStreak,
    getLast7Days,
  };
}
