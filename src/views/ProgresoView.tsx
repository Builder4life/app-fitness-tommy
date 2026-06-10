import { BarChart2 } from 'lucide-react';

const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

type Last7Day = {
  date: string;
  dow: number;
  status: 'done' | 'missed' | 'rest' | 'pending';
  isToday: boolean;
};

interface ProgresoProps {
  completedThisMonth: number;
  streak: number;
  last7Days: Last7Day[];
}

function getMotivation(streak: number): string {
  if (streak <= 3)  return '¡Empieza fuerte, Tommy! 💪';
  if (streak <= 7)  return '¡Vas bien, sigue así! 🔥';
  if (streak <= 14) return '¡Excelente consistencia! ⚡';
  if (streak <= 21) return '¡A mitad del mes, no pares! 🏆';
  return '¡Casi terminas el mes, leyenda! 👑';
}

const STATUS_ICON: Record<Last7Day['status'], string> = {
  done:    '✓',
  missed:  '○',
  rest:    '—',
  pending: '○',
};
const STATUS_COLOR: Record<Last7Day['status'], string> = {
  done:    '#e8a020',
  missed:  '#8892a4',
  rest:    '#4a5568',
  pending: '#8892a4',
};

export function ProgresoView({ completedThisMonth, streak, last7Days }: ProgresoProps) {
  const barPct = Math.min((completedThisMonth / 26) * 100, 100); // ~26 workout days/month

  return (
    <div className="pb-6">
      {/* Motivational message */}
      <div
        className="rounded-[12px] px-4 py-3 mb-4"
        style={{
          background: 'rgba(232,160,32,0.07)',
          border: '1px solid rgba(232,160,32,0.2)',
        }}
      >
        <p style={{ color: '#e8a020', fontSize: '14px', fontWeight: 600 }}>
          {getMotivation(streak)}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div
          className="rounded-[12px] px-4 py-4"
          style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <p style={{ color: '#8892a4', fontSize: '11px', marginBottom: '4px' }}>Este mes</p>
          <p style={{ color: '#e8a020', fontSize: '40px', fontWeight: 800, lineHeight: 1 }}>
            {completedThisMonth}
          </p>
          <p style={{ color: '#8892a4', fontSize: '12px', marginTop: '4px' }}>días completados</p>
        </div>
        <div
          className="rounded-[12px] px-4 py-4"
          style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <p style={{ color: '#8892a4', fontSize: '11px', marginBottom: '4px' }}>Racha actual</p>
          <p style={{ color: '#f0f2f5', fontSize: '40px', fontWeight: 800, lineHeight: 1 }}>
            {streak}
          </p>
          <p style={{ color: '#8892a4', fontSize: '12px', marginTop: '4px' }}>días seguidos</p>
        </div>
      </div>

      {/* Monthly progress bar */}
      <div
        className="rounded-[12px] px-4 py-4 mb-4"
        style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <p style={{ color: '#f0f2f5', fontSize: '13px', fontWeight: 600 }}>
            Progreso del mes
          </p>
          <p style={{ color: '#8892a4', fontSize: '12px' }}>
            {completedThisMonth} / 26 días
          </p>
        </div>
        <div
          className="rounded-full overflow-hidden"
          style={{ height: '8px', background: 'rgba(255,255,255,0.07)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${barPct}%`,
              background: 'linear-gradient(90deg, #e8a020, #f5b840)',
            }}
          />
        </div>
      </div>

      {/* Last 7 days */}
      <div
        className="rounded-[12px] px-4 py-4"
        style={{ background: '#161a21', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        <p
          className="font-semibold uppercase tracking-widest mb-4"
          style={{ color: '#8892a4', fontSize: '11px', letterSpacing: '0.1em' }}
        >
          Últimos 7 días
        </p>
        <div className="flex items-end justify-between gap-1">
          {last7Days.map((d) => (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5">
              <span
                className="font-bold"
                style={{
                  color: STATUS_COLOR[d.status],
                  fontSize: d.status === 'done' ? '16px' : '13px',
                  lineHeight: 1,
                }}
              >
                {STATUS_ICON[d.status]}
              </span>
              <span
                style={{
                  color: d.isToday ? '#e8a020' : '#8892a4',
                  fontSize: '10px',
                  fontWeight: d.isToday ? 700 : 400,
                }}
              >
                {DAY_SHORT[d.dow]}
              </span>
              {d.isToday && (
                <span
                  className="rounded-full"
                  style={{ width: '4px', height: '4px', background: '#e8a020' }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 px-1">
        {[
          { icon: '✓', label: 'Completado', color: '#e8a020' },
          { icon: '○', label: 'Pendiente', color: '#8892a4' },
          { icon: '—', label: 'Descanso', color: '#4a5568' },
        ].map(({ icon, label, color }) => (
          <div key={label} className="flex items-center gap-1">
            <span style={{ color, fontSize: '12px', fontWeight: 700 }}>{icon}</span>
            <span style={{ color: '#8892a4', fontSize: '11px' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {completedThisMonth === 0 && (
        <div className="flex flex-col items-center py-8 gap-2 mt-2">
          <BarChart2 size={32} color="#8892a4" strokeWidth={1.5} />
          <p style={{ color: '#8892a4', fontSize: '13px', textAlign: 'center' }}>
            Completa tu primer entrenamiento para ver estadísticas
          </p>
        </div>
      )}
    </div>
  );
}
