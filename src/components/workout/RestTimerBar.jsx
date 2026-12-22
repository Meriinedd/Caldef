import { Timer, Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react'

const PRESET_SECONDS = [60, 90, 120]

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function RestTimerBar({
  duration,
  remaining,
  isRunning,
  isFinished,
  autoStart,
  onSelectDuration,
  onToggleRun,
  onReset,
  onAdjust,
  onToggleAutoStart,
}) {
  const progress =
    duration > 0 ? Math.min(100, Math.round(((duration - remaining) / duration) * 100)) : 0

  return (
    <section
      className={`overflow-hidden rounded-[1.75rem] border-2 p-4 transition ${
        isFinished
          ? 'border-[#22b07e] bg-[#e9fbf3] shadow-[0_5px_0_#b9ebd5]'
          : isRunning
            ? 'border-[#7ec0ff] bg-[#eef6ff] shadow-[0_5px_0_#cfe4ff]'
            : 'border-[#f0e3d6] bg-white shadow-[0_5px_0_#ead9c8]'
      }`}
    >
      {/* Top Row: Clock + Presets */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition ${
              isFinished
                ? 'border-[#1f9f72] bg-[#2ecc95] text-white'
                : isRunning
                  ? 'border-[#2d7cd4] bg-[#55a6ff] text-white'
                  : 'border-[#e6d7c8] bg-[#fff6ec] text-[#7a687f]'
            }`}
          >
            <Timer size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-3xl leading-none font-bold tabular-nums text-[#3d3142]">
                {formatTime(remaining)}
              </span>
              {isFinished && (
                <span className="rounded-full bg-[#2ecc95] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  ครบแล้ว!
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-[#8a758e]">
              พักระหว่างเซ็ต • ตั้งไว้ {duration} วิ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="btn-game btn-cream flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
          aria-label="รีเซ็ตเวลาพัก"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Progress */}
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/80 ring-1 ring-[#e8dcd0]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isFinished ? 'bg-[#2ecc95]' : 'bg-[#55a6ff]'
          }`}
          style={{ width: `${isFinished ? 100 : progress}%` }}
        />
      </div>

      {/* Big thumb-friendly controls */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onAdjust(-15)}
          className="btn-game btn-cream flex items-center justify-center gap-0.5 rounded-2xl py-2.5 text-xs font-bold"
        >
          <Minus size={13} />
          15
        </button>
        <button
          type="button"
          onClick={onToggleRun}
          className={`btn-game col-span-2 flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-bold ${
            isRunning ? 'btn-peach' : 'btn-sky'
          }`}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? 'พักเวลา' : 'เริ่มพัก'}
        </button>
        <button
          type="button"
          onClick={() => onAdjust(15)}
          className="btn-game btn-cream flex items-center justify-center gap-0.5 rounded-2xl py-2.5 text-xs font-bold"
        >
          <Plus size={13} />
          15
        </button>
      </div>

      {/* Presets & auto-start */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {PRESET_SECONDS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => onSelectDuration(sec)}
              className={`rounded-xl px-3 py-1 font-display text-xs font-bold tabular-nums transition ${
                duration === sec
                  ? 'bg-[#3d3142] text-white'
                  : 'bg-white text-[#7a687f] ring-1 ring-[#e6d7c8]'
              }`}
            >
              {sec} วิ
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#6e5c73]">
          <input
            type="checkbox"
            checked={autoStart}
            onChange={(e) => onToggleAutoStart(e.target.checked)}
            className="h-4 w-4 rounded accent-[#2ecc95]"
          />
          เริ่มเองเมื่อติ๊กเซ็ต
        </label>
      </div>
    </section>
  )
}
