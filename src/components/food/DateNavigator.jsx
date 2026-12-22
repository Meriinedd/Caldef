import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatThaiDate, getTodayKey, shiftDateKey } from '../../utils/date'

export default function DateNavigator({ selectedDate, onChangeDate }) {
  const todayKey = getTodayKey()
  const isToday = selectedDate === todayKey

  return (
    <div className="card-soft flex items-center justify-between gap-2 px-2 py-2">
      <button
        type="button"
        onClick={() => onChangeDate(shiftDateKey(selectedDate, -1))}
        className="btn-game btn-cream flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
        aria-label="วันก่อนหน้า"
      >
        <ChevronLeft size={19} />
      </button>

      <div className="flex min-w-0 flex-1 flex-col items-center justify-center">
        <label className="relative flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 transition hover:bg-[#fff6ec]">
          <Calendar size={15} className="shrink-0 text-[#ff8b6a]" />
          <span className="truncate text-sm font-bold text-[#3d3142]">
            {formatThaiDate(selectedDate)}
          </span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onChangeDate(e.target.value)
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="เลือกวันที่"
          />
        </label>

        {!isToday && (
          <button
            type="button"
            onClick={() => onChangeDate(todayKey)}
            className="mt-0.5 rounded-full bg-[#e9fbf3] px-2.5 py-0.5 text-[10px] font-bold text-[#1f9f72] ring-1 ring-[#b9ebd5]"
          >
            กลับไปวันนี้
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => onChangeDate(shiftDateKey(selectedDate, 1))}
        className="btn-game btn-cream flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
        aria-label="วันถัดไป"
      >
        <ChevronRight size={19} />
      </button>
    </div>
  )
}
