import { useState, useEffect, useRef, useCallback } from 'react';
import {
  CheckCircle, Circle, Dumbbell, Calendar, Pill, BarChart2,
  Zap, Wind, Moon, ChevronDown, ChevronUp, Droplets, type LucideIcon,
} from 'lucide-react';
import { WORKOUTS, SUPPLEMENTS, MONTH_NAMES, type DayWorkout, type Exercise } from './workoutData';
import {
  useStorage, todayStr, toDateStr, isDayCompleted,
  type DayData, type StorageData,
} from './useStorage';
import { ProgresoView } from './views/ProgresoView';

// ─── constants ────────────────────────────────────────────────────────────────

type Tab = 'hoy' | 'semana' | 'suplementos' | 'progreso';

const now = new Date();
const TODAY_DOW   = now.getDay();
const TODAY_DATE  = todayStr();
const MONTH_YEAR  = `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;

function getWorkoutForDow(dow: number): DayWorkout {
  return WORKOUTS.find((w) => w.dayIndex === dow) ?? WORKOUTS[0];
}

type TabDef = {
  id: Tab;
  label: string;
  Icon: LucideIcon;
};
const TABS: TabDef[] = [
  { id: 'hoy',          label: 'Hoy',         Icon: Dumbbell  },
  { id: 'semana',       label: 'Semana',       Icon: Calendar  },
  { id: 'suplementos',  label: 'Suplementos',  Icon: Pill      },
  { id: 'progreso',     label: 'Progreso',     Icon: BarChart2 },
];

// ─── shared ui ────────────────────────────────────────────────────────────────

function SectionLabel({ text }: { text: string }) {
  return (
    <p className="font-semibold uppercase tracking-widest mb-3"
      style={{ color: '#8892a4', fontSize: '11px', letterSpacing: '0.1em' }}>
      {text}
    </p>
  );
}

function CardioCard({ text }: { text: string }) {
  return (
    <div className="rounded-[12px] px-4 py-3 mb-4 flex items-center gap-3"
      style={{ background: 'rgba(232,160,32,0.07)', border: '1px solid rgba(232,160,32,0.2)' }}>
      <Wind size={16} color="#e8a020" strokeWidth={1.5} />
      <span style={{ color: '#e8a020', fontSize: '13px', fontWeight: 500 }}>{text}</span>
    </div>
  );
}

function NutritionBanner({ text }: { text: string }) {
  return (
    <div className="rounded-[12px] px-4 py-3 mb-4"
      style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)' }}>
      <p style={{ color: '#4ade80', fontSize: '13px', lineHeight: '1.55' }}>{text}</p>
    </div>
  );
}

function CompleteButton({ done, onDone }: { done: boolean; onDone: () => void }) {
  return (
    <button onClick={done ? undefined : onDone} disabled={done}
      className="w-full py-4 rounded-[12px] font-semibold transition-all active:scale-[0.98]"
      style={{
        background: done ? 'rgba(34,197,94,0.15)' : 'linear-gradient(135deg,#22c55e,#16a34a)',
        color: done ? '#22c55e' : '#fff',
        border: done ? '1px solid rgba(34,197,94,0.35)' : 'none',
        fontSize: '15px', letterSpacing: '0.02em', cursor: done ? 'default' : 'pointer',
      }}>
      {done ? '✓ Día completado' : 'Marcar día completo'}
    </button>
  );
}

// ─── DayNotesInput ─────────────────────────────────────────────────────────────
// debounced 500ms, syncs when initialValue changes (tab switch)

function DayNotesInput({ initialValue, onSave }: { initialValue: string; onSave: (v: string) => void }) {
  const [local, setLocal] = useState(initialValue);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setLocal(initialValue); }, [initialValue]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const handleChange = (v: string) => {
    setLocal(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onSave(v), 500);
  };

  return (
    <textarea value={local} onChange={(e) => handleChange(e.target.value)}
      placeholder="Notas del día... (peso usado, cómo te sentiste)"
      rows={3}
      className="w-full rounded-[12px] resize-none mb-4 px-4 py-3 outline-none focus:ring-1"
      style={{
        background: '#111418', border: '1px solid rgba(255,255,255,0.07)',
        color: '#f0f2f5', fontSize: '13px', lineHeight: '1.55', caretColor: '#e8a020',
      }}
    />
  );
}

// ─── ExerciseCard ─────────────────────────────────────────────────────────────
// tap body area → toggle weight input; saved weight shows as gray tag

interface ExerciseCardProps {
  exercise: Exercise;
  checked: boolean;
  onToggle: () => void;
  weight: string;
  onWeightChange: (w: string) => void;
}

function ExerciseCard({ exercise, checked, onToggle, weight, onWeightChange }: ExerciseCardProps) {
  const [imgFailed, setImgFailed]   = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [localWeight, setLocalWeight] = useState(weight);

  useEffect(() => { setLocalWeight(weight); }, [weight]);

  const showImage = !!exercise.imageSrc && !imgFailed;

  const handleWeightChange = (v: string) => {
    setLocalWeight(v);
    onWeightChange(v);
  };

  return (
    <div className="rounded-[12px] overflow-hidden mb-3"
      style={{
        background: '#161a21', transition: 'border-color 0.2s',
        border: `1px solid ${checked ? 'rgba(232,160,32,0.2)' : 'rgba(255,255,255,0.07)'}`,
      }}>
      {showImage && (
        <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
          <img src={exercise.imageSrc} alt={exercise.name}
            className="w-full h-full object-cover" onError={() => setImgFailed(true)} />
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, transparent 40%, rgba(13,15,18,0.85) 100%)' }} />
        </div>
      )}

      <div className="flex items-start gap-3 px-4 py-3">
        {/* Checkbox */}
        <button onClick={onToggle}
          className="mt-0.5 flex-shrink-0 transition-transform active:scale-90"
          aria-label={checked ? 'Marcar incompleto' : 'Marcar completo'}>
          {checked
            ? <CheckCircle size={22} color="#e8a020" fill="#e8a020" strokeWidth={0} />
            : <Circle size={22} color="#8892a4" strokeWidth={1.5} />}
        </button>

        {/* Body — tapping toggles weight input */}
        <div className="flex-1 min-w-0 cursor-pointer"
          onClick={() => setShowWeight((v) => !v)}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-semibold truncate"
                style={{
                  color: checked ? '#8892a4' : '#f0f2f5', fontSize: '15px',
                  textDecoration: checked ? 'line-through' : 'none', transition: 'color 0.2s',
                }}>
                {exercise.name}
              </span>
              {weight && (
                <span className="flex-shrink-0 px-1.5 py-0.5 rounded"
                  style={{
                    background: 'rgba(255,255,255,0.06)', color: '#8892a4',
                    fontSize: '11px', whiteSpace: 'nowrap',
                  }}>
                  {weight}
                </span>
              )}
            </div>
            <span className="flex-shrink-0 px-2.5 py-0.5 rounded-full font-semibold"
              style={{
                background: 'rgba(232,160,32,0.12)', color: '#e8a020',
                fontSize: '12px', border: '1px solid rgba(232,160,32,0.25)', whiteSpace: 'nowrap',
              }}>
              {exercise.sets}×{exercise.reps}
            </span>
          </div>
          {exercise.note && (
            <p style={{ color: '#8892a4', fontSize: '12px', marginTop: '2px' }}>
              {exercise.note}
            </p>
          )}
        </div>
      </div>

      {/* Weight input (expanded) */}
      {showWeight && (
        <div className="px-4 pb-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <input type="text" value={localWeight} onChange={(e) => handleWeightChange(e.target.value)}
            onBlur={(e) => onWeightChange(e.target.value)}
            placeholder="Peso usado (ej: 40 lbs)"
            className="w-full mt-3 rounded-[8px] px-3 py-2 outline-none"
            style={{
              background: '#0d0f12', border: '1px solid rgba(255,255,255,0.1)',
              color: '#f0f2f5', fontSize: '13px', caretColor: '#e8a020',
            }}
          />
        </div>
      )}
    </div>
  );
}

// ─── HoyView ─────────────────────────────────────────────────────────────────

interface HoyProps {
  dayData: DayData;
  onExerciseToggle: (name: string, checked: boolean) => void;
  onWeightChange:   (name: string, w: string) => void;
  onNotesChange:    (notes: string) => void;
  onWorkoutDone:    () => void;
  onCardioDone:     () => void;
}

function HoyView({ dayData, onExerciseToggle, onWeightChange, onNotesChange, onWorkoutDone, onCardioDone }: HoyProps) {
  const workout   = getWorkoutForDow(TODAY_DOW);
  const allExercises = workout.sections.flatMap((s) => s.exercises);
  const doneCount = allExercises.filter((e) => dayData.exercises[e.name]).length;
  const progress  = allExercises.length > 0 ? doneCount / allExercises.length : 0;

  if (workout.isRest) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}>
          <Moon size={32} color="#8892a4" strokeWidth={1.5} />
        </div>
        <h2 className="font-bold" style={{ color: '#f0f2f5', fontSize: '20px' }}>
          Día de Descanso 😴
        </h2>
        <p className="text-center px-8"
          style={{ color: '#8892a4', fontSize: '14px', lineHeight: '1.55' }}>
          Descanso · Mínimo 6–7 horas de sueño
        </p>
      </div>
    );
  }

  if (workout.isCardioOnly) {
    return (
      <div className="pb-6">
        <div className="rounded-[12px] mb-5 px-4 py-4"
          style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)', borderLeft: '3px solid #e8a020' }}>
          <p style={{ color: '#8892a4', fontSize: '12px', marginBottom: '2px' }}>Sesión de hoy</p>
          <h2 className="font-bold" style={{ color: '#f0f2f5', fontSize: '18px' }}>
            {workout.dayName} · {workout.title} {workout.emoji}
          </h2>
        </div>
        {workout.cardio && <CardioCard text={workout.cardio} />}
        <DayNotesInput key={TODAY_DATE} initialValue={dayData.notes} onSave={onNotesChange} />
        <CompleteButton done={dayData.cardio} onDone={onCardioDone} />
      </div>
    );
  }

  return (
    <div className="pb-6">
      {/* Day header */}
      <div className="rounded-[12px] mb-4 px-4 py-4 flex items-start justify-between gap-3"
        style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)', borderLeft: '3px solid #e8a020' }}>
        <div>
          <p style={{ color: '#8892a4', fontSize: '12px', marginBottom: '2px' }}>Sesión de hoy</p>
          <h2 className="font-bold" style={{ color: '#f0f2f5', fontSize: '18px' }}>
            {workout.dayName} · {workout.title} {workout.emoji}
          </h2>
        </div>
        {allExercises.length > 0 && (
          <div className="text-right flex-shrink-0">
            <p style={{ color: '#8892a4', fontSize: '11px' }}>Completados</p>
            <p className="font-bold" style={{ color: '#e8a020', fontSize: '20px' }}>
              {doneCount}
              <span style={{ color: '#8892a4', fontSize: '14px', fontWeight: 400 }}>
                /{allExercises.length}
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {allExercises.length > 0 && (
        <div className="rounded-full mb-4 overflow-hidden"
          style={{ height: '4px', background: 'rgba(255,255,255,0.07)' }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg,#e8a020,#f5b840)' }} />
        </div>
      )}

      {workout.cardio && <CardioCard text={workout.cardio} />}

      {workout.sections.map((section) => (
        <div key={section.title}>
          <SectionLabel text={section.title} />
          {section.exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              checked={!!dayData.exercises[ex.name]}
              onToggle={() => onExerciseToggle(ex.name, !dayData.exercises[ex.name])}
              weight={dayData.weights[ex.name] ?? ''}
              onWeightChange={(w) => onWeightChange(ex.name, w)}
            />
          ))}
        </div>
      ))}

      {workout.nutritionBanner && <NutritionBanner text={workout.nutritionBanner} />}

      <DayNotesInput key={TODAY_DATE} initialValue={dayData.notes} onSave={onNotesChange} />
      <CompleteButton done={dayData.workoutDone} onDone={onWorkoutDone} />
    </div>
  );
}

// ─── SemanaView ───────────────────────────────────────────────────────────────

function SemanaView({ storageData }: { storageData: StorageData }) {
  const [expanded, setExpanded] = useState<number | null>(TODAY_DOW);

  const weekDates: Record<number, string> = (() => {
    const map: Record<number, string> = {};
    const base = new Date();
    base.setHours(12, 0, 0, 0);
    const baseDow = base.getDay();
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(d.getDate() - baseDow + i);
      map[i] = toDateStr(d);
    }
    return map;
  })();

  const ordered = [1, 2, 3, 4, 5, 6, 0].map((i) => WORKOUTS.find((w) => w.dayIndex === i)!);

  return (
    <div className="pb-6">
      <p className="font-semibold uppercase tracking-widest mb-4"
        style={{ color: '#8892a4', fontSize: '11px', letterSpacing: '0.1em' }}>
        Programa semanal
      </p>

      {ordered.map((workout) => {
        const isToday  = workout.dayIndex === TODAY_DOW;
        const isOpen   = expanded === workout.dayIndex;
        const allEx    = workout.sections.flatMap((s) => s.exercises);
        const dateKey  = weekDates[workout.dayIndex];
        const saved    = storageData[dateKey];
        const done     = saved ? isDayCompleted(dateKey, saved) : false;
        const isPast   = dateKey < TODAY_DATE;

        return (
          <div key={workout.dayIndex} className="rounded-[12px] mb-3 overflow-hidden"
            style={{
              background: '#161a21',
              border: `1px solid ${done ? 'rgba(232,160,32,0.4)' : isToday ? 'rgba(232,160,32,0.25)' : 'rgba(255,255,255,0.07)'}`,
            }}>
            <button
              onClick={() => setExpanded(isOpen ? null : workout.dayIndex)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left">
              <span className="text-lg" style={{ lineHeight: 1 }}>{workout.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold"
                    style={{ color: isToday ? '#e8a020' : '#f0f2f5', fontSize: '14px' }}>
                    {workout.dayName}
                  </p>
                  {isToday && (
                    <span className="px-1.5 py-0.5 rounded"
                      style={{ background: 'rgba(232,160,32,0.12)', color: '#e8a020', fontSize: '10px', fontWeight: 700 }}>
                      HOY
                    </span>
                  )}
                  {done && (
                    <span className="px-1.5 py-0.5 rounded font-bold"
                      style={{ background: 'rgba(232,160,32,0.12)', color: '#e8a020', fontSize: '11px' }}>
                      ✓
                    </span>
                  )}
                </div>
                <p style={{ color: '#8892a4', fontSize: '12px' }}>
                  {workout.isRest
                    ? 'Descanso'
                    : workout.isCardioOnly
                    ? workout.cardio
                    : `${workout.title} · ${allEx.length} ejercicios`}
                </p>
              </div>
              {!workout.isRest && (
                isOpen ? <ChevronUp size={16} color="#8892a4" /> : <ChevronDown size={16} color="#8892a4" />
              )}
            </button>

            {isOpen && !workout.isRest && (
              <div className="px-4 pb-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                {workout.cardio && <div className="pt-3"><CardioCard text={workout.cardio} /></div>}

                {workout.sections.map((section) => (
                  <div key={section.title} className="pt-3">
                    <SectionLabel text={section.title} />
                    {section.exercises.map((ex) => {
                      const exDone   = saved?.exercises[ex.name] ?? false;
                      const exWeight = saved?.weights[ex.name] ?? '';
                      return (
                        <div key={ex.id} className="flex items-center gap-3 py-2"
                          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          {/* Read-only check */}
                          {(isPast || !isToday) ? (
                            exDone
                              ? <CheckCircle size={18} color="#e8a020" fill="#e8a020" strokeWidth={0} />
                              : <Circle size={18} color="#8892a4" strokeWidth={1.5} />
                          ) : (
                            <Circle size={18} color="rgba(255,255,255,0.15)" strokeWidth={1.5} />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-medium"
                                style={{
                                  color: exDone ? '#8892a4' : '#f0f2f5', fontSize: '13px',
                                  textDecoration: exDone ? 'line-through' : 'none',
                                }}>
                                {ex.name}
                              </p>
                              {exWeight && (
                                <span className="px-1.5 py-0.5 rounded"
                                  style={{ background: 'rgba(255,255,255,0.06)', color: '#8892a4', fontSize: '11px' }}>
                                  {exWeight}
                                </span>
                              )}
                            </div>
                            {ex.note && (
                              <p style={{ color: '#8892a4', fontSize: '11px', marginTop: '1px' }}>{ex.note}</p>
                            )}
                          </div>
                          <span className="flex-shrink-0 px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: 'rgba(232,160,32,0.1)', color: '#e8a020', fontSize: '11px', border: '1px solid rgba(232,160,32,0.2)' }}>
                            {ex.sets}×{ex.reps}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}

                {/* Saved notes for past days */}
                {saved?.notes && (isPast || !isToday) && (
                  <div className="mt-3 rounded-[8px] px-3 py-2"
                    style={{ background: '#111418', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <p style={{ color: '#8892a4', fontSize: '11px', marginBottom: '4px' }}>Notas</p>
                    <p style={{ color: '#f0f2f5', fontSize: '13px', lineHeight: '1.55' }}>{saved.notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── SuplementosView ──────────────────────────────────────────────────────────

interface SuplementosProps {
  dayData: DayData;
  onSupplementToggle: (name: string, checked: boolean) => void;
  onWaterChange: (checked: boolean) => void;
}

function SuplementosView({ dayData, onSupplementToggle, onWaterChange }: SuplementosProps) {
  const doneCount = SUPPLEMENTS.filter((s) => dayData.supplements[s]).length;

  return (
    <div className="pb-6">
      <div className="flex items-center justify-between mb-4">
        <p className="font-bold" style={{ color: '#f0f2f5', fontSize: '18px' }}>
          Suplementos de hoy
        </p>
        <span className="px-3 py-1 rounded-full font-semibold"
          style={{ background: 'rgba(232,160,32,0.1)', color: '#e8a020', fontSize: '12px', border: '1px solid rgba(232,160,32,0.25)' }}>
          {doneCount}/{SUPPLEMENTS.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="rounded-full mb-5 overflow-hidden"
        style={{ height: '4px', background: 'rgba(255,255,255,0.07)' }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(doneCount / SUPPLEMENTS.length) * 100}%`, background: 'linear-gradient(90deg,#e8a020,#f5b840)' }} />
      </div>

      <div className="rounded-[12px] overflow-hidden mb-4"
        style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}>
        {SUPPLEMENTS.map((supp, idx) => {
          const checked = !!dayData.supplements[supp];
          return (
            <button key={supp}
              onClick={() => onSupplementToggle(supp, !checked)}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors"
              style={{
                borderBottom: idx < SUPPLEMENTS.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                background: checked ? 'rgba(232,160,32,0.04)' : 'transparent',
              }}>
              {checked
                ? <CheckCircle size={20} color="#e8a020" fill="#e8a020" strokeWidth={0} />
                : <Circle size={20} color="#8892a4" strokeWidth={1.5} />}
              <span style={{
                color: checked ? '#8892a4' : '#f0f2f5', fontSize: '14px',
                fontWeight: checked ? 400 : 500,
                textDecoration: checked ? 'line-through' : 'none', transition: 'color 0.2s',
              }}>
                {supp}
              </span>
            </button>
          );
        })}
      </div>

      {/* Water checkbox */}
      <button
        onClick={() => onWaterChange(!dayData.water)}
        className="w-full flex items-center gap-3 rounded-[12px] px-4 py-3 mb-3 transition-colors"
        style={{
          background: dayData.water ? 'rgba(56,189,248,0.1)' : 'rgba(56,189,248,0.07)',
          border: `1px solid ${dayData.water ? 'rgba(56,189,248,0.4)' : 'rgba(56,189,248,0.2)'}`,
        }}>
        {dayData.water
          ? <CheckCircle size={20} color="#38bdf8" fill="#38bdf8" strokeWidth={0} />
          : <Circle size={20} color="#38bdf8" strokeWidth={1.5} />}
        <Droplets size={16} color="#38bdf8" strokeWidth={1.5} />
        <span style={{ color: '#38bdf8', fontSize: '13px', fontWeight: 500 }}>
          Tomé mi galón de agua hoy
        </span>
      </button>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('hoy');
  const storage = useStorage();

  const todayData = storage.getDay(TODAY_DATE);

  const completedCount = storage.getCompletedCount();
  const streak         = storage.getStreak();
  const last7Days      = storage.getLast7Days();

  const handleExerciseToggle = useCallback(
    (name: string, checked: boolean) => storage.setExercise(TODAY_DATE, name, checked),
    [storage],
  );
  const handleWeightChange = useCallback(
    (name: string, w: string) => storage.setWeight(TODAY_DATE, name, w),
    [storage],
  );
  const handleNotesChange = useCallback(
    (notes: string) => storage.setNotes(TODAY_DATE, notes),
    [storage],
  );
  const handleWorkoutDone = useCallback(
    () => storage.setWorkoutDone(TODAY_DATE),
    [storage],
  );
  const handleCardioDone = useCallback(
    () => storage.setCardioDone(TODAY_DATE),
    [storage],
  );
  const handleSupplementToggle = useCallback(
    (name: string, checked: boolean) => storage.setSupplement(TODAY_DATE, name, checked),
    [storage],
  );
  const handleWaterChange = useCallback(
    (checked: boolean) => storage.setWater(TODAY_DATE, checked),
    [storage],
  );

  return (
    <div className="min-h-screen flex justify-center"
      style={{ background: '#0d0f12', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div className="relative flex flex-col w-full" style={{ maxWidth: '480px', minHeight: '100vh' }}>

        {/* Sticky header */}
        <header className="sticky top-0 z-20 px-4 pt-12 pb-4"
          style={{
            background: 'rgba(13,15,18,0.92)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
          }}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(232,160,32,0.15)' }}>
                  <Zap size={16} color="#e8a020" fill="#e8a020" />
                </div>
                <h1 className="font-bold tracking-tight"
                  style={{ color: '#f0f2f5', fontSize: '22px' }}>
                  Rutina de Tommy
                </h1>
              </div>
              <div className="flex items-center gap-2 ml-1 mt-0.5">
                <p style={{ color: '#8892a4', fontSize: '12px' }}>{MONTH_YEAR}</p>
                <span style={{ color: 'rgba(255,255,255,0.15)', fontSize: '12px' }}>·</span>
                <p style={{ color: '#8892a4', fontSize: '12px' }}>Programa · 1 mes</p>
              </div>
            </div>

            {/* Completed badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full mt-1"
              style={{ background: 'rgba(232,160,32,0.1)', border: '1px solid rgba(232,160,32,0.3)' }}>
              <span style={{ color: '#e8a020', fontSize: '14px', lineHeight: 1 }}>🏆</span>
              <span className="font-semibold"
                style={{ color: '#e8a020', fontSize: '11px', whiteSpace: 'nowrap' }}>
                {completedCount} {completedCount === 1 ? 'día completado' : 'días completados'}
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto px-4 pt-5" style={{ paddingBottom: '88px' }}>
          {activeTab === 'hoy' && (
            <HoyView
              dayData={todayData}
              onExerciseToggle={handleExerciseToggle}
              onWeightChange={handleWeightChange}
              onNotesChange={handleNotesChange}
              onWorkoutDone={handleWorkoutDone}
              onCardioDone={handleCardioDone}
            />
          )}
          {activeTab === 'semana' && (
            <SemanaView storageData={storage.data} />
          )}
          {activeTab === 'suplementos' && (
            <SuplementosView
              dayData={todayData}
              onSupplementToggle={handleSupplementToggle}
              onWaterChange={handleWaterChange}
            />
          )}
          {activeTab === 'progreso' && (
            <ProgresoView
              completedThisMonth={completedCount}
              streak={streak}
              last7Days={last7Days}
            />
          )}
        </main>

        {/* Bottom tab bar */}
        <nav className="fixed bottom-0 z-20 flex w-full"
          style={{
            maxWidth: '480px',
            background: 'rgba(22,26,33,0.97)',
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(255,255,255,0.07)',
            paddingBottom: 'env(safe-area-inset-bottom, 8px)',
          }}>
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button key={id} onClick={() => setActiveTab(id)}
                className="flex-1 flex flex-col items-center justify-center py-3 gap-1 relative transition-all"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2"
                    style={{ width: '32px', height: '2px', background: '#e8a020', borderRadius: '0 0 4px 4px' }} />
                )}
                <Icon size={20} color={active ? '#e8a020' : '#8892a4'} strokeWidth={active ? 2 : 1.5} />
                <span className="font-medium"
                  style={{ fontSize: '10px', color: active ? '#e8a020' : '#8892a4', transition: 'color 0.2s' }}>
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
