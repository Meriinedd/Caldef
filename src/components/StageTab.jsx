import { useMemo, useState } from 'react'
import {
  Star,
  Lock,
  Trophy,
  Utensils,
  Dumbbell,
  MapPin,
} from 'lucide-react'
import forestMapBg from '../assets/forest-map-bg.jpg'
import { formatThaiDate } from '../utils/date'
import { WORKOUT_TYPE_MAP } from '../data/workoutPlans'

const NODE_X_PCT = [50, 74, 50, 26]
const ROW_STEP_PX = 108
const TOP_PAD_PX = 76

export default function StageTab({
  journey,
  onJumpToFoodDate,
  onJumpToWorkoutDate,
}) {
  const defaultStage = useMemo(
    () =>
      journey.stages.find((s) => s.status === 'current') ||
      journey.stages[journey.stages.length - 1],
    [journey.stages],
  )
  const [selectedStageNum, setSelectedStageNum] = useState(
    defaultStage?.stageNumber || 1,
  )

  const selectedStage =
    journey.stages.find((s) => s.stageNumber === selectedStageNum) || defaultStage

  // Build smooth SVG path connecting each stage circle in the forest meadow
  const trailHeight = Math.max(460, TOP_PAD_PX + journey.stages.length * ROW_STEP_PX + 70)
  const pathPoints = journey.stages.map((_, idx) => ({
    x: NODE_X_PCT[idx % 4] * 3.2, // viewBox width = 320
    y: TOP_PAD_PX + idx * ROW_STEP_PX,
  }))

  let pathD = ''
  if (pathPoints.length > 1) {
    pathD = `M ${pathPoints[0].x} ${pathPoints[0].y}`
    for (let i = 1; i < pathPoints.length; i++) {
      const prev = pathPoints[i - 1]
      const curr = pathPoints[i]
      const midY = (prev.y + curr.y) / 2
      pathD += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`
    }
  }

  return (
    <div className="space-y-4">
      {/* Stage Summary Header */}
      <section className="card-cute bg-gradient-to-r from-[#eefcf5] via-white to-[#fff5e4] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#f2c14e] bg-[#ffe27a] text-[#7a5200] shadow-[0_3px_0_#d99f1c]">
              <MapPin size={22} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#3d3142]">
                ป่าผจญภัยแห่งสุขภาพ
              </h2>
              <p className="text-[11px] font-semibold text-[#8a758e]">
                ด่านที่ {journey.currentStageNumber} = วันนี้ • 1 วัน = 1 ด่าน
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="flex items-center justify-end gap-1 font-display text-sm font-bold text-[#b87700]">
              <Star size={14} className="fill-[#ffc845] text-[#d99f1c]" />
              {journey.totalStars}
            </p>
            <p className="flex items-center justify-end gap-1 font-display text-xs font-bold text-[#1f9f72]">
              <Trophy size={12} />
              {journey.totalScore} คะแนน
            </p>
          </div>
        </div>
      </section>

      {/* Selected Stage Details */}
      {selectedStage && (
        <section className="card-cute p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-[#3d3142]">
                ด่านที่ {selectedStage.stageNumber}{' '}
                {selectedStage.isLocked ? '🔒' : ''}
              </h3>
              <p className="text-xs font-semibold text-[#8a758e]">
                {formatThaiDate(selectedStage.dateKey)} •{' '}
                {WORKOUT_TYPE_MAP[selectedStage.workoutType]?.label || 'Rest'}
              </p>
            </div>
            <div className="flex items-center gap-0.5 rounded-full bg-[#fff8e6] px-2.5 py-1 ring-1 ring-[#f6dfa1]">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  size={15}
                  className={
                    selectedStage.stars >= s
                      ? 'fill-[#ffc845] text-[#d99f1c]'
                      : 'fill-[#efe5da] text-[#ded0c1]'
                  }
                />
              ))}
            </div>
          </div>

          {selectedStage.isLocked ? (
            <p className="mt-3 rounded-2xl bg-[#f9f3ec] p-3 text-center text-xs font-semibold text-[#8a758e]">
              ด่านนี้จะเปิดอัตโนมัติเมื่อถึงวันนั้น เก็บดาวด่านปัจจุบันรอไว้ได้เลย!
            </p>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-2xl bg-[#fff8e8] p-2.5">
                  <p className="text-[10px] font-bold text-[#a37d29]">คะแนน</p>
                  <p className="font-display text-base font-bold text-[#8a5d00]">
                    {selectedStage.score}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#eefcf5] p-2.5">
                  <p className="text-[10px] font-bold text-[#5a9e82]">โปรตีน</p>
                  <p className="font-display text-base font-bold text-[#1f9f72]">
                    {selectedStage.protein}g
                  </p>
                </div>
                <div className="rounded-2xl bg-[#eef6ff] p-2.5">
                  <p className="text-[10px] font-bold text-[#618ec0]">เซ็ตฝึก</p>
                  <p className="font-display text-base font-bold text-[#2f7fd4]">
                    {selectedStage.doneSets}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToFoodDate(selectedStage.dateKey)}
                  className="btn-game btn-peach flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
                >
                  <Utensils size={14} />
                  จดอาหารด่านนี้
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToWorkoutDate(selectedStage.dateKey)}
                  className="btn-game btn-sky flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
                >
                  <Dumbbell size={14} />
                  ฝึกด่านนี้
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {/* Cartoon Forest Adventure Map */}
      <section className="relative overflow-hidden rounded-[2rem] border-3 border-[#87b56b] shadow-[0_6px_0_#6f9956]">
        {/* Forest background image */}
        <img
          src={forestMapBg}
          alt="แผนที่ป่าผจญภัย"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Subtle warm veil so level nodes pop sharply */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-[#2e4d23]/15" />

        {/* Adventure stage trail + nodes */}
        <div className="relative mx-auto w-full" style={{ height: `${trailHeight}px` }}>
          {pathD && (
            <svg
              viewBox={`0 0 320 ${trailHeight}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Soft dirt road outline */}
              <path
                d={pathD}
                fill="none"
                stroke="rgba(255, 245, 220, 0.78)"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {/* Dashed stepping trail */}
              <path
                d={pathD}
                fill="none"
                stroke="#d2a66d"
                strokeWidth="6"
                strokeDasharray="10 12"
                strokeLinecap="round"
              />
            </svg>
          )}

          {journey.stages.map((stage, idx) => {
            const leftPct = NODE_X_PCT[idx % 4]
            const topPx = TOP_PAD_PX + idx * ROW_STEP_PX
            const isSelected = selectedStage?.stageNumber === stage.stageNumber
            const isCurrent = stage.status === 'current'
            const isCleared = stage.stars >= 1

            return (
              <div
                key={stage.dateKey}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${leftPct}%`, top: `${topPx}px` }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedStageNum(stage.stageNumber)}
                  className={`btn-game relative flex h-[80px] w-[80px] flex-col items-center justify-center rounded-full border-4 transition ${
                    stage.isLocked
                      ? 'border-[#b9c2b2] bg-[#eef2e8]/95 text-[#7c8875] shadow-[0_6px_0_#99a690]'
                      : isCurrent
                        ? 'border-white bg-gradient-to-b from-[#34d99f] to-[#1fad7c] text-white shadow-[0_7px_0_#16825c] ring-4 ring-[#fff5b8]/90'
                        : isCleared
                          ? 'border-white bg-gradient-to-b from-[#ffe27a] to-[#ffb830] text-[#5e3d00] shadow-[0_6px_0_#d18d0d]'
                          : 'border-white bg-[#fffaf0] text-[#6d5c73] shadow-[0_6px_0_#d9c7b4]'
                  } ${isSelected ? 'scale-110' : 'hover:scale-105'}`}
                >
                  {isCurrent && (
                    <span className="absolute -top-3.5 animate-bounce rounded-full border-2 border-white bg-[#ff6b98] px-2.5 py-0.5 text-[9px] font-extrabold text-white shadow-sm">
                      วันนี้!
                    </span>
                  )}

                  {stage.isLocked ? (
                    <Lock size={22} />
                  ) : (
                    <>
                      <span className="text-[10px] leading-none font-bold opacity-90">
                        ด่าน
                      </span>
                      <span className="font-display text-2xl leading-none font-bold">
                        {stage.stageNumber}
                      </span>
                    </>
                  )}

                  {!stage.isLocked && (
                    <div className="absolute -bottom-2.5 flex gap-0.5 rounded-full bg-white px-2 py-0.5 shadow-sm ring-1 ring-[#e8dcd0]">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={10}
                          className={
                            stage.stars >= s
                              ? 'fill-[#ffc845] text-[#d99f1c]'
                              : 'fill-[#efe5da] text-[#ded0c1]'
                          }
                        />
                      ))}
                    </div>
                  )}
                </button>
              </div>
            )
          })}

          {/* Bottom legend pill sitting cleanly over the meadow */}
          <div className="absolute right-3 bottom-3 left-3 rounded-2xl border-2 border-white/80 bg-[#fffaf0]/92 px-3 py-2 text-center text-[10px] font-bold text-[#4a5a42] shadow-sm backdrop-blur-xs">
            ⭐ ดาว 1: จดอาหารหรือฝึก 1 เซ็ต • ⭐ ดาว 2: 2 มื้อ หรือฝึก 3 เซ็ต • ⭐ ดาว 3: โปรตีน ≥75% + ฝึก 3 เซ็ต
          </div>
        </div>
      </section>
    </div>
  )
}
