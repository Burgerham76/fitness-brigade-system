import { useState } from 'react';
import { CalendarCheck, Check } from 'lucide-react';
import { useStore } from '../../services/useStore';
import { Button, Card, PageHeader } from '../../components/ui/Primitives';

const DAYS = [
  { key: 'Monday', short: 'Mon' },
  { key: 'Tuesday', short: 'Tue' },
  { key: 'Wednesday', short: 'Wed' },
  { key: 'Thursday', short: 'Thu' },
  { key: 'Friday', short: 'Fri' },
  { key: 'Saturday', short: 'Sat' },
  { key: 'Sunday', short: 'Sun' },
];

const HOURS = ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'];

function ScheduleMatrixCard({
  activeTrainer,
  trainers,
  fixedTrainerId,
  selectedId,
  onSelectTrainer,
  initialSchedule,
  onSave,
}) {
  const [draft, setDraft] = useState(() => initialSchedule || {});

  const toggleSlot = (dayKey, hour) => {
    setDraft((prev) => {
      const availSlots = prev[dayKey] || [];
      const bookedMap = prev.__booked || {};
      const bookedSlots = bookedMap[dayKey] || [];

      const isAvail = availSlots.includes(hour);
      const isBooked = bookedSlots.includes(hour);

      // Cycle: Off-Duty -> Available -> Booked -> Off-Duty
      if (!isAvail && !isBooked) {
        return {
          ...prev,
          [dayKey]: [...availSlots, hour],
        };
      }
      if (isAvail) {
        return {
          ...prev,
          [dayKey]: availSlots.filter((h) => h !== hour),
          __booked: {
            ...bookedMap,
            [dayKey]: [...bookedSlots, hour],
          },
        };
      }
      return {
        ...prev,
        __booked: {
          ...bookedMap,
          [dayKey]: bookedSlots.filter((h) => h !== hour),
        },
      };
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trainer Schedules"
        subtitle={
          fixedTrainerId
            ? 'Click blocks to cycle status: Off-Duty → Available (Red) → Booked (Blue).'
            : 'Click blocks to cycle status: Off-Duty → Available (Red) → Booked (Blue) on a trainer’s behalf.'
        }
        action={
          <Button onClick={() => activeTrainer && onSave(activeTrainer.id, draft)}>
            <Check className="w-4 h-4" />
            <span>Save {activeTrainer?.name?.split(' ').slice(-1)[0] || 'Trainer'}'s Schedule</span>
          </Button>
        }
      />

      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {!fixedTrainerId ? (
            <div className="flex items-center gap-3">
              <label htmlFor="select-trainer-sched" className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Select Trainer:
              </label>
              <select
                id="select-trainer-sched"
                value={selectedId}
                onChange={(e) => onSelectTrainer(e.target.value)}
                className="h-9 px-3 text-sm font-medium bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.specialty || 'Coaching'})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="text-sm font-semibold text-[#0A0A0A]">
              {activeTrainer?.name} — <span className="text-zinc-500 font-normal">{activeTrainer?.specialty}</span>
            </div>
          )}

          <div className="flex items-center gap-4 text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#CC0000] inline-block" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-blue-600 inline-block" />
              Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-white border border-zinc-300 inline-block" />
              Off-Duty
            </span>
          </div>
        </div>

        <div className="overflow-x-auto border border-zinc-200 rounded-lg">
          <table className="w-full text-xs border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-600">
                <th className="py-2.5 px-3 text-left font-semibold w-20 border-r border-zinc-200">Time</th>
                {DAYS.map((d) => (
                  <th key={d.key} className="py-2.5 px-2 text-center font-semibold border-r border-zinc-200 last:border-r-0">
                    {d.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {HOURS.map((hour) => (
                <tr key={hour}>
                  <td className="py-2 px-3 font-mono-num font-medium text-zinc-600 bg-zinc-50/50 border-r border-zinc-200">
                    {hour}
                  </td>
                  {DAYS.map((d) => {
                    const isAvail = (draft[d.key] || []).includes(hour);
                    const isBooked = (draft.__booked?.[d.key] || []).includes(hour);
                    const stateLabel = isBooked ? 'Booked' : isAvail ? 'Available' : 'Off-Duty';
                    return (
                      <td key={d.key} className="p-0.5 border-r border-zinc-200 last:border-r-0">
                        <button
                          type="button"
                          onClick={() => toggleSlot(d.key, hour)}
                          aria-label={`${d.key} ${hour} ${stateLabel}`}
                          title={`${d.key} ${hour}: ${stateLabel} (click to cycle)`}
                          className={`w-full h-8 rounded-xs flex items-center justify-center transition cursor-pointer ${
                            isBooked
                              ? 'bg-blue-600 text-white hover:bg-blue-700'
                              : isAvail
                                ? 'bg-[#CC0000] text-white hover:bg-[#A80000]'
                                : 'bg-white text-transparent hover:bg-zinc-100'
                          }`}
                        >
                          {isBooked ? <CalendarCheck className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default function TrainerSchedulesMatrix({ fixedTrainerId = null }) {
  const { state, saveTrainerSchedule } = useStore();
  const trainers = state.users.filter((u) => !u.isDeleted && u.role === 'TRAINER');

  const [selectedId, setSelectedId] = useState(fixedTrainerId || trainers[0]?.id || '');
  const activeTrainer = trainers.find((t) => t.id === selectedId) || trainers[0];
  const effectiveTrainerId = activeTrainer?.id || selectedId || '';
  const savedSchedule = state.trainerSchedules[effectiveTrainerId] || {};

  return (
    <ScheduleMatrixCard
      key={`${effectiveTrainerId}:${JSON.stringify(savedSchedule)}`}
      activeTrainer={activeTrainer}
      trainers={trainers}
      fixedTrainerId={fixedTrainerId}
      selectedId={effectiveTrainerId}
      onSelectTrainer={setSelectedId}
      initialSchedule={savedSchedule}
      onSave={saveTrainerSchedule}
    />
  );
}
