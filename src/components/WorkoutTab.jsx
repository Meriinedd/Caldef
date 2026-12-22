import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  MoonStar,
  Dumbbell,
  Star,
  PlayCircle,
} from 'lucide-react'
import { WORKOUT_TYPES, WORKOUT_TYPE_MAP } from '../data/workoutPlans'
import { getTodayKey, parseDateKey, shiftDateKey } from '../utils/date'
import DateNavigator from './food/DateNavigator'
import WeeklyScheduleBar from './workout/WeeklyScheduleBar'
import RestTimerBar from './workout/RestTimerBar'
import ExerciseFormModal from './workout/ExerciseFormModal'
import ExerciseDemoModal from './workout/ExerciseDemoModal'

function playTimerBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.45)
  } catch {
    // ข้ามหากเบราว์เซอร์ไม่อนุญาตให้เล่นเสียง
  }
}

function getMondayBasedIndex(dayIndex) {
  return dayIndex === 0 ? 6 : dayIndex - 1
}

export default function WorkoutTab({
  profile,
  schedule,
  plans,
  workoutLogs,
  selectedDate: controlledDate,
  onChangeDate,
  onUpdateScheduleDay,
  onSaveExercise,
  onDeleteExercise,
  onToggleSet,
  onUpdateSetWeight,
  onResetWorkoutDay,
}) {
  const [localDate, setLocalDate] = useState(getTodayKey)
  const selectedDate = controlledDate || localDate
  const setSelectedDate = onChangeDate || setLocalDate
  const [overrideType, setOverrideType] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState(null)
  const [demoExercise, setDemoExercise] = useState(null)

  // Rest Timer state
  const [restDuration, setRestDuration] = useState(90)
  const [restRemaining, setRestRemaining] = useState(90)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerFinished, setTimerFinished] = useState(false)
  const [autoStartTimer, setAutoStartTimer] = useState(true)
  const endTimeRef = useRef(null)

  const selectedDayIndex = parseDateKey(selectedDate).getDay()
  const scheduledType = schedule[selectedDayIndex] || 'rest'
  const activeType = overrideType || scheduledType

  useEffect(() => {
    setOverrideType(null)
  }, [selectedDate, profile.id])

  useEffect(() => {
    if (!timerRunning) return
    endTimeRef.current = Date.now() + restRemaining * 1000

    const interval = window.setInterval(() => {
      const leftMs = endTimeRef.current - Date.now()
      if (leftMs <= 0) {
        setRestRemaining(0)
        setTimerRunning(false)
        setTimerFinished(true)
        playTimerBeep()
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(180)
        }
        window.clearInterval(interval)
      } else {
        setRestRemaining(Math.ceil(leftMs / 1000))
      }
    }, 250)

    return () => window.clearInterval(interval)
  }, [timerRunning])

  const startRestTimer = (seconds = restDuration) => {
    setTimerFinished(false)
    setRestRemaining(seconds)
    endTimeRef.current = Date.now() + seconds * 1000
    setTimerRunning(true)
  }

  const handleSelectDuration = (sec) => {
    setRestDuration(sec)
    setTimerRunning(false)
    setTimerFinished(false)
    setRestRemaining(sec)
  }

  const handleToggleRun = () => {
    if (timerRunning) {
      setTimerRunning(false)
      return
    }
    if (restRemaining <= 0) {
      startRestTimer(restDuration)
      return
    }
    setTimerFinished(false)
    setTimerRunning(true)
  }

  const handleResetTimer = () => {
    setTimerRunning(false)
    setTimerFinished(false)
    setRestRemaining(restDuration)
  }

  const handleAdjustTimer = (delta) => {
    setTimerFinished(false)
    setRestRemaining((prev) => {
      const next = Math.max(10, Math.min(600, prev + delta))
      if (timerRunning) {
        endTimeRef.current = Date.now() + next * 1000
      }
      return next
    })
  }

  const handleSelectWeekday = (targetDayIndex) => {
    const diff = getMondayBasedIndex(targetDayIndex) - getMondayBasedIndex(selectedDayIndex)
    setSelectedDate(shiftDateKey(selectedDate, diff))
  }

  const currentPlan = activeType !== 'rest' ? plans[activeType] : null
  const dayWorkoutLog = useMemo(() => {
    return workoutLogs?.[selectedDate]?.[activeType] || {}
  }, [workoutLogs, selectedDate, activeType])

  const exercises = currentPlan?.exercises || []

  const totalSets = exercises.reduce((sum, ex) => sum + (Number(ex.sets) || 1), 0)
  const doneSets = exercises.reduce((sum, ex) => {
    let count = 0
    for (let i = 1; i <= (Number(ex.sets) || 1); i++) {
      if (dayWorkoutLog?.[ex.id]?.[i]?.done) count++
    }
    return sum + count
  }, 0)
  const completionPct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0

  const handleToggleSetClick = (exerciseId, setNumber) => {
    const wasDone = !!dayWorkoutLog?.[exerciseId]?.[setNumber]?.done
    onToggleSet(selectedDate, activeType, exerciseId, setNumber)
    if (!wasDone && autoStartTimer) {
      startRestTimer(restDuration)
    }
  }

  return (
    <div className="space-y-4">
      <DateNavigator
        selectedDate={selectedDate}
        onChangeDate={setSelectedDate}
      />

      <WeeklyScheduleBar
        profileName={profile.name}
        schedule={schedule}
        selectedDate={selectedDate}
        onSelectWeekday={handleSelectWeekday}
        onUpdateScheduleDay={onUpdateScheduleDay}
      />

      {/* Quick switch workout type */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {WORKOUT_TYPES.map((type) => {
          const isCurrent = activeType === type.id
          const isScheduled = scheduledType === type.id
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => setOverrideType(type.id === scheduledType ? null : type.id)}
              className={`btn-game shrink-0 rounded-2xl px-3.5 py-2 text-xs font-bold ${
                isCurrent ? 'btn-sky' : 'btn-cream'
              }`}
            >
              {type.label}
              {isScheduled ? ' ★' : ''}
            </button>
          )
        })}
      </div>

      {activeType === 'rest' ? (
        <section className="card-cute p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl border-2 border-[#d9ccf7] bg-[#f4f0ff] text-[#6d4ac9]">
            <MoonStar size={28} />
          </div>
          <h3 className="mt-3 text-base font-bold text-[#3d3142]">
            วันนี้เป็นวันพักฟื้น (Rest Day)
          </h3>
          <p className="mt-1 text-xs font-medium text-[#8a758e]">
            พักผ่อนให้เต็มที่ กินโปรตีนให้ถึง แล้วพรุ่งนี้ค่อยลุยต่อครับ
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {WORKOUT_TYPES.filter((t) => t.id !== 'rest').map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOverrideType(t.id)}
                className="btn-game btn-cream rounded-2xl px-3.5 py-2 text-xs font-bold"
              >
                ฝึก {t.label} แทน
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <RestTimerBar
            duration={restDuration}
            remaining={restRemaining}
            isRunning={timerRunning}
            isFinished={timerFinished}
            autoStart={autoStartTimer}
            onSelectDuration={handleSelectDuration}
            onToggleRun={handleToggleRun}
            onReset={handleResetTimer}
            onAdjust={handleAdjustTimer}
            onToggleAutoStart={setAutoStartTimer}
          />

          {/* Daily Workout Progress Card */}
          <section className="card-cute p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eefcf5] text-[#1f9f72]">
                  <Dumbbell size={19} />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-[#3d3142]">
                    {currentPlan?.label || WORKOUT_TYPE_MAP[activeType]?.fullLabel}
                  </h2>
                  <p className="font-display text-xs font-semibold tabular-nums text-[#7a687f]">
                    ทำแล้ว {doneSets}/{totalSets} เซ็ต ({completionPct}%)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onResetWorkoutDay(selectedDate, activeType)}
                className="btn-game btn-cream flex shrink-0 items-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold"
              >
                <RotateCcw size={13} />
                รีเซ็ต
              </button>
            </div>

            <div className="mt-3 h-3 w-full overflow-hidden rounded-full border border-[#efe2d5] bg-[#f8f0e7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#34d399] to-[#2ecc95] transition-all duration-300"
                style={{ width: `${Math.max(doneSets > 0 ? 4 : 0, completionPct)}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingExercise(null)
                setModalOpen(true)
              }}
              className="btn-game btn-mint mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-bold"
            >
              <Plus size={16} strokeWidth={2.5} />
              เพิ่มท่าออกกำลังกายใหม่
            </button>
          </section>

          {/* Exercise Cards */}
          {exercises.length === 0 ? (
            <div className="card-soft p-8 text-center">
              <p className="text-sm font-semibold text-[#8a758e]">
                ยังไม่มีท่าออกกำลังกายในวันนี้
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {exercises.map((ex) => {
                const setCount = Math.max(1, Number(ex.sets) || 1)
                const allDone = Array.from({ length: setCount }).every(
                  (_, idx) => !!dayWorkoutLog?.[ex.id]?.[idx + 1]?.done,
                )

                return (
                  <div
                    key={ex.id}
                    className={`rounded-[1.75rem] border-2 p-4 transition ${
                      allDone
                        ? 'border-[#2ecc95] bg-[#eefcf5] shadow-[0_5px_0_#b9ebd5]'
                        : 'border-[#f0e3d6] bg-white shadow-[0_5px_0_#ead9c8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-base font-bold text-[#3d3142]">
                            {ex.name}
                          </h3>
                          {allDone && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#2ecc95] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              <Star size={10} className="fill-[#ffe27a] text-[#ffe27a]" />
                              ครบแล้ว!
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#8a758e]">
                          {ex.muscle && (
                            <span className="rounded-full bg-[#f5efe8] px-2.5 py-0.5 text-[11px] text-[#6d5c73]">
                              {ex.muscle}
                            </span>
                          )}
                          <span className="tabular-nums">
                            {setCount} เซ็ต × {ex.reps} ครั้ง
                          </span>
                          <button
                            type="button"
                            onClick={() => setDemoExercise(ex)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#2f7fd4] ring-1 ring-[#cce2ff] transition hover:bg-[#dceeff]"
                          >
                            <PlayCircle size={12} />
                            ดูท่าสาธิต
                          </button>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExercise(ex)
                            setModalOpen(true)
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f7f2ec] text-[#7a687f] hover:bg-[#eee4d9]"
                          aria-label={`แก้ไข ${ex.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExercise(activeType, ex.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff0f3] text-[#d9486f] hover:bg-[#ffe0e7]"
                          aria-label={`ลบ ${ex.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Thumb-friendly vertical set rows */}
                    <div className="mt-3 space-y-2">
                      {Array.from({ length: setCount }).map((_, idx) => {
                        const setNum = idx + 1
                        const setState = dayWorkoutLog?.[ex.id]?.[setNum] || {}
                        const checked = !!setState.done
                        const weight = setState.weight ?? ''

                        return (
                          <div
                            key={setNum}
                            className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 ${
                              checked
                                ? 'border-[#b9ebd5] bg-white'
                                : 'border-[#f3e8dd] bg-[#fffaf4]'
                            }`}
                          >
                            <span className="font-display text-sm font-bold tabular-nums text-[#5c4b5f]">
                              เซ็ต {setNum}
                            </span>

                            <div className="flex items-center gap-2">
                              <div className="relative flex items-center">
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  value={weight}
                                  onChange={(e) =>
                                    onUpdateSetWeight(
                                      selectedDate,
                                      activeType,
                                      ex.id,
                                      setNum,
                                      e.target.value,
                                    )
                                  }
                                  placeholder="0"
                                  className="w-20 rounded-xl border-2 border-[#eadbcc] bg-white py-2 pr-7 pl-2 text-right font-display text-xs font-bold tabular-nums text-[#3d3142] outline-none focus:border-[#55a6ff]"
                                />
                                <span className="pointer-events-none absolute right-2 text-[10px] font-bold text-[#9e8aa3]">
                                  kg
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleSetClick(ex.id, setNum)}
                                className={`btn-game flex min-w-[86px] items-center justify-center gap-1 rounded-2xl px-3 py-2 text-xs font-bold ${
                                  checked ? 'btn-mint' : 'btn-cream'
                                }`}
                              >
                                {checked && <Check size={14} strokeWidth={3} />}
                                {checked ? 'เสร็จ!' : 'ติ๊ก (+25)'}
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      <ExerciseFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingExercise(null)
        }}
        workoutLabel={currentPlan?.label || WORKOUT_TYPE_MAP[activeType]?.fullLabel}
        editingExercise={editingExercise}
        onSave={(exercise) => onSaveExercise(activeType, exercise)}
      />

      <ExerciseDemoModal
        exercise={demoExercise}
        onClose={() => setDemoExercise(null)}
      />
    </div>
  )
}
