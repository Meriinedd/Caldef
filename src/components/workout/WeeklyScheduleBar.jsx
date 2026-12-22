import { useState } from 'react'
import { CalendarDays, Check, SlidersHorizontal } from 'lucide-react'
import { WEEKDAYS, WORKOUT_TYPES, WORKOUT_TYPE_MAP } from '../../data/workoutPlans'
import { parseDateKey } from '../../utils/date'

const TYPE_STYLES = {
  upper: 'border-[#bddcff] bg-[#eef6ff] text-[#2f7fd4] shadow-[0_3px_0_#cfe4ff]',
  lower: 'border-[#dacbf9] bg-[#f5f0ff] text-[#6d4ac9] shadow-[0_3px_0_#e3d7fb]',
  full: 'border-[#b9ebd5] bg-[#eefcf5] text-[#1f9f72] shadow-[0_3px_0_#c9f2df]',
  cardio: 'border-[#f7dfa4] bg-[#fff8e6] text-[#c77d00] shadow-[0_3px_0_#f4e2b8]',
  rest: 'border-[#e8dcd0] bg-[#faf5ef] text-[#8a758e] shadow-[0_3px_0_#ebe0d4]',
}

const ACTIVE_STYLES = {
  upper: 'border-[#2f7fd4] bg-[#55a6ff] text-white shadow-[0_3px_0_#2d7cd4]',
  lower: 'border-[#6d4ac9] bg-[#9b7ef5] text-white shadow-[0_3px_0_#6c4bc4]',
  full: 'border-[#1f9f72] bg-[#2ecc95] text-white shadow-[0_3px_0_#1f9f72]',
  cardio: 'border-[#d98a00] bg-[#ffb732] text-white shadow-[0_3px_0_#cc8400]',
  rest: 'border-[#6e5d75] bg-[#8d7a94] text-white shadow-[0_3px_0_#635369]',
}

export default function WeeklyScheduleBar({
  profileName,
  schedule,
  selectedDate,
  onSelectWeekday,
  onUpdateScheduleDay,
}) {
  const [editing, setEditing] = useState(false)
  const selectedDayIndex = parseDateKey(selectedDate).getDay()

  return (
    <section className="card-cute p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#eef6ff] text-[#2f7fd4]">
            <CalendarDays size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#3d3142]">
              ตารางสัปดาห์ • {profileName}
            </h2>
            <p className="text-[11px] font-medium text-[#8a758e]">
              เลื่อนเลือกวัน หรือกดจัดตารางเองได้
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className={`btn-game flex shrink-0 items-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold ${
            editing ? 'btn-mint' : 'btn-cream'
          }`}
        >
          {editing ? <Check size={14} /> : <SlidersHorizontal size={14} />}
          {editing ? 'เสร็จแล้ว' : 'จัดตาราง'}
        </button>
      </div>

      {/* Roomy scroll strip on phone, 7-column grid on larger screens */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-7">
        {WEEKDAYS.map((day) => {
          const typeId = schedule[day.dayIndex] || 'rest'
          const typeInfo = WORKOUT_TYPE_MAP[typeId] || WORKOUT_TYPE_MAP.rest
          const isSelected = selectedDayIndex === day.dayIndex

          return (
            <button
              key={day.dayIndex}
              type="button"
              onClick={() => onSelectWeekday(day.dayIndex)}
              className={`btn-game flex min-w-[66px] shrink-0 flex-col items-center justify-center rounded-2xl border-2 px-2 py-2.5 text-center sm:min-w-0 ${
                isSelected ? ACTIVE_STYLES[typeId] : TYPE_STYLES[typeId]
              }`}
            >
              <span className="text-xs font-extrabold">{day.short}</span>
              <span className="mt-0.5 text-[10px] font-bold opacity-95">
                {typeInfo.id === 'full' ? 'Full' : typeInfo.label}
              </span>
            </button>
          )
        })}
      </div>

      {editing && (
        <div className="mt-3 space-y-2 border-t-2 border-dashed border-[#efe2d5] pt-3">
          {WEEKDAYS.map((day) => {
            const currentType = schedule[day.dayIndex] || 'rest'
            return (
              <div
                key={day.dayIndex}
                className="space-y-1.5 rounded-2xl border-2 border-[#f3e8dd] bg-[#fffaf4] p-3"
              >
                <p className="text-xs font-bold text-[#3d3142]">{day.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {WORKOUT_TYPES.map((type) => {
                    const active = currentType === type.id
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => onUpdateScheduleDay(day.dayIndex, type.id)}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                          active
                            ? 'bg-[#3d3142] text-white'
                            : 'bg-white text-[#7a687f] ring-1 ring-[#e6d7c8]'
                        }`}
                      >
                        {type.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
